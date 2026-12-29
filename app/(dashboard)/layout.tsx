"use client";

import Navbar from "@/components/ui/Navbar";
import { usePictureStore } from "@/store/pictureStore";
import { useEffect, useMemo, useState, ReactNode } from "react";
import { SearchProvider, useSearch } from "../contexts/SearchContext";

type Props = {
    children: ReactNode;
};

const DashboardContent = ({ children }: Props) => {
    const [scrolled, setScrolled] = useState(false);
    const { pictures } = usePictureStore();
    const { searchQuery, setSearchQuery } = useSearch();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const suggestions = useMemo(() => {
        const out = new Set<string>();

        for (const p of pictures) {
            for (const t of p.tags ?? []) {
                const tag = String(t).trim();

                if (!tag) continue;

                out.add(tag.startsWith("#") ? tag : `#${tag}`);
            }

            if (p.location) {
                out.add(`loc:${String(p.location).trim()}`);
            }

            if (p.id) {
                out.add(`id:${String(p.id)}`);
            }
        }

        return Array.from(out).slice(0, 50);
    }, [pictures]);

    return (
        <div className="w-full min-h-dvh flex flex-col">
            <Navbar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                scrolled={scrolled}
                suggestions={suggestions}
            />

            <main className="flex-1">
                {children}
            </main>
        </div>
    );
};

const DashboardLayout = ({ children }: Props) => {
    return (
        <SearchProvider>
            <DashboardContent>
                {children}
            </DashboardContent>
        </SearchProvider>
    );
};

export default DashboardLayout;