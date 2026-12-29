"use client";

import { useEffect, useState } from "react";
import { Loader2, ChevronRight } from "lucide-react";
import { API } from "@/lib/api";

type Category = {
    label: string;
    value: string;
    photoCount: number;
};

type CategoryResponse = {
    success: boolean;
    data: Category[];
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
    onCategoryChange: (category: string) => void;
};

const CategoryFilters = ({
    selectedCategory,
    onCategoryChange,
}: Props) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [failedPage, setFailedPage] = useState(1);

    const fetchCategories = async (currentPage: number) => {
        try {
            setError("");

            if (currentPage === 1) {
                setIsLoading(true);
            } else {
                setIsLoadingMore(true);
            }

            const { data } = await API.get<CategoryResponse>(
                "/pictures/categories/explore",
                {
                    params: {
                        page: currentPage,
                        limit: 5,
                    },
                }
            );

            setCategories((previous) =>
                currentPage === 1
                    ? data.data
                    : [...previous, ...data.data]
            );

            setPage(data.pagination.page);
            setHasNextPage(data.pagination.hasNextPage);
        } catch {
            setFailedPage(currentPage);
            setError("Failed to load categories.");
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    };

    useEffect(() => {
        void fetchCategories(1);
    }, []);

    const categoryButtonClass = (value: string) => `
        shrink-0 whitespace-nowrap
        rounded-full
        px-4 py-2
        sm:px-5 sm:py-2.5
        lg:px-6
        text-sm sm:text-base
        font-medium
        transition-all duration-200
        active:scale-95
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary/50
        ${
            selectedCategory === value
                ? "bg-primary text-background shadow-sm"
                : "border border-border bg-background text-foreground hover:bg-muted"
        }
    `;

    return (
        <section
            aria-label="Photo categories"
            className="
                w-full
                px-1 sm:px-3 lg:px-4
                py-1 sm:py-2
            "
        >
            {isLoading ? (
                <div
                    className="
                        flex items-center gap-2 sm:gap-3
                        overflow-hidden
                        lg:justify-center
                    "
                >
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div
                            key={index}
                            className="
                                h-9 sm:h-11
                                w-20 sm:w-24
                                shrink-0
                                animate-pulse
                                rounded-full
                                bg-foreground/10
                            "
                        />
                    ))}
                </div>
            ) : (
                <div
                    className="
                        flex items-center gap-2 sm:gap-3
                        overflow-x-auto
                        overscroll-x-contain
                        scroll-smooth
                        pb-2
                        [scrollbar-width:none]
                        [&::-webkit-scrollbar]:hidden
                        lg:justify-center
                    "
                >
                    <button
                        type="button"
                        aria-pressed={selectedCategory === "ALL"}
                        onClick={() => onCategoryChange("ALL")}
                        className={categoryButtonClass("ALL")}
                    >
                        All
                    </button>

                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category.value}
                            aria-pressed={
                                selectedCategory === category.value
                            }
                            onClick={() =>
                                onCategoryChange(category.value)
                            }
                            className={categoryButtonClass(
                                category.value
                            )}
                        >
                            {category.label}
                        </button>
                    ))}

                    {hasNextPage && (
                        <button
                            type="button"
                            disabled={isLoadingMore}
                            onClick={() =>
                                void fetchCategories(page + 1)
                            }
                            className="
                                flex shrink-0 items-center gap-1
                                rounded-full
                                border border-border
                                px-4 py-2
                                sm:py-2.5
                                text-sm sm:text-base
                                font-medium
                                text-muted-foreground
                                transition-colors
                                hover:bg-muted
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {isLoadingMore ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <>
                                    More
                                    <ChevronRight className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    )}
                </div>
            )}

            {error && (
                <div className="mt-2 flex justify-center">
                    <button
                        type="button"
                        onClick={() =>
                            void fetchCategories(failedPage)
                        }
                        className="
                            text-sm font-medium text-destructive
                            underline underline-offset-4
                        "
                    >
                        {error} Retry
                    </button>
                </div>
            )}
        </section>
    );
};

export default CategoryFilters;