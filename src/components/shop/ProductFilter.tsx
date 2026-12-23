"use client";

import { getProductCategories } from "@/lib/shop-product-api";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryFilter = ({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) => {
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const data = await getProductCategories();

        if (active) {
          setCategories(["All", ...data]);
        }
      } catch {
        if (active) {
          toast.error("Failed to load categories. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading categories"
        className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
            selectedCategory === category
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-border bg-background hover:bg-muted"
          }`}>
          {category}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
