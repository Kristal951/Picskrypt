"use client";

import { useEffect, useRef, useState } from "react";
import { API } from "@/lib/api";
import { ImageIcon } from "lucide-react";
import { Masonry } from "masonic";
import { MasonryCard } from "../ui/MasonryCard";
import { Picture } from "@/types/Photo";
import { GUTTER } from "@/lib/constants";
import MasonrySkeleton from "../ui/MasonrySkeleton";

type PhotoResponse = {
    success: boolean;
    data: Picture[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
};

type Props = {
    selectedCategory: string;
};

function useColumnCount() {
    const [count, setCount] = useState(2);

    useEffect(() => {
        const md = window.matchMedia("(min-width: 768px)");
        const xl = window.matchMedia("(min-width: 1280px)");
        const update = () => setCount(xl.matches ? 4 : md.matches ? 3 : 2);

        update();
        md.addEventListener("change", update);
        xl.addEventListener("change", update);
        return () => {
            md.removeEventListener("change", update);
            xl.removeEventListener("change", update);
        };
    }, []);

    return count;
}

const PhotoGallery = ({ selectedCategory }: Props) => {
    const [photos, setPhotos] = useState<Picture[]>([]);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    const loaderRef = useRef<HTMLDivElement>(null);
    const columnCount = useColumnCount();
    console.log(photos)

    useEffect(() => {
        const controller = new AbortController();

        const fetchPhotos = async () => {
            try {
                if (page === 1) {
                    setIsLoading(true);
                } else {
                    setIsLoadingMore(true);
                }
                setError("");

                const { data } = await API.get<PhotoResponse>(
                    "/pictures/explore",
                    {
                        params: {
                            page,
                            limit: 12,
                            category:
                                selectedCategory === "ALL"
                                    ? undefined
                                    : selectedCategory,
                        },
                        signal: controller.signal,
                    }
                );

                if (controller.signal.aborted) return;

                setPhotos((previous) =>
                    page === 1
                        ? data.data
                        : [...previous, ...data.data]
                );

                setHasNextPage(data.pagination.hasNextPage);
            } catch {
                if (!controller.signal.aborted) {
                    setError("Failed to load photos.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                    setIsLoadingMore(false);
                }
            }
        };

        void fetchPhotos();

        return () => controller.abort();
    }, [page, selectedCategory, retry]);

    useEffect(() => {
        const element = loaderRef.current;

        if (
            !element ||
            isLoading ||
            isLoadingMore ||
            !hasNextPage ||
            error
        ) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    setPage((previous) => previous + 1);
                }
            },
            {
                rootMargin: "200px",
                threshold: 0,
            }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, [isLoading, isLoadingMore, hasNextPage, error, page]);

    if (isLoading && page === 1) {
        return (
            <MasonrySkeleton />
        );
    }

    if (!isLoading && !error && photos.length === 0) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
                <ImageIcon className="h-10 w-10 text-muted-foreground" />

                <h2 className="font-heading text-xl font-semibold">
                    No photos found
                </h2>

                <p className="text-sm text-muted-foreground">
                    There are no photos in this category yet.
                </p>
            </div>
        );
    }

    return (
        <section className="flex w-full flex-col gap-4 py-2">
            <div className="w-full">
                <Masonry
                    items={photos}
                    render={MasonryCard}
                    itemKey={(pic: Picture) => pic.id}
                    columnCount={columnCount}
                    columnGutter={GUTTER}
                    rowGutter={GUTTER}
                    itemHeightEstimate={320}
                    overscanBy={3}
                />
            </div>

            {hasNextPage && !error && (
                <div
                    ref={loaderRef}
                    className="flex min-h-12 items-center justify-center"
                >
                    {isLoadingMore && (
                        <MasonrySkeleton/>
                    )}
                </div>
            )}

            {error && (
                <button
                    type="button"
                    onClick={() => setRetry((previous) => previous + 1)}
                    className="mx-auto text-sm text-destructive"
                >
                    {error} Retry
                </button>
            )}
        </section>
    );
};

export default PhotoGallery;