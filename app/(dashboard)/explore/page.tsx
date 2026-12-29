"use client";

import { useState } from "react";
import CategoryFilters from "@/components/explore/CategoryFilters";
import PhotoGallery from "@/components/explore/PhotoGallery";

const Page = () => {
  const [selectedCategory, setSelectedCategory] =
    useState("ALL");

  return (
    <main className="flex min-h-dvh w-full flex-col gap-8 px-6 pt-22 pb-10">
      <div className="flex w-full items-center flex-col gap-1">
        <h1 className="font-heading text-2xl md:text-4xl font-bold">
          Explore Categories
        </h1>
        <p className="font-sans text-base text-muted-foreground">
          Discover photos and creative minds.
        </p>
      </div>

      <CategoryFilters
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <section className="w-full">
        {/* <h2 className="font-heading text-xl font-semibold">
          {selectedCategory === "ALL"
            ? "Discover photos"
            : `${selectedCategory} photos`}
        </h2> */}
        <PhotoGallery
          key={selectedCategory}
          selectedCategory={selectedCategory}
        />
      </section>
    </main>
  );
};

export default Page;