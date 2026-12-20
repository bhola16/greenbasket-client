"use client";

import { getProductCategories } from "@/lib/shop-product-api";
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

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getProductCategories();
        setCategories(["All", ...data]);
      } catch {
        toast.error("Failed to load categories. Please try again.");
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryChange = (category: string) => {
    onCategoryChange(category);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => handleCategoryChange(category)}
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
