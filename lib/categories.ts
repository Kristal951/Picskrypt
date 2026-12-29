import { PhotoCategory } from "@prisma/client";

export const formatCategoryLabel = (category: string): string => {
  return category
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const getValidCategories = () => {
  return Object.values(PhotoCategory).map((category) => ({
    label: formatCategoryLabel(category),
    value: category,
  }));
};
