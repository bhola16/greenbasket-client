"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { getProductCategories } from "@/lib/shop-product-api";
import { toast } from "sonner";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryFilter = ({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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
    const params = new URLSearchParams(searchParams.toString());

    if (category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }

    onCategoryChange(category);

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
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
