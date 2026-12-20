"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllProducts, Product } from "@/lib/shop-product-api";
import { PackageOpen, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import CategoryFilter from "./ProductFilter";
import ProductCard from "../shared/Product-Card";

const PRODUCTS_PER_PAGE = 10;

const ProductGrid = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const category = searchParams.get("category") || "All";
  const pageParam = Number(searchParams.get("page") || "1");

  const currentPage =
    Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const hasFilters = search.trim() !== "" || category !== "All";

  // Fetch products
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllProducts(category, search);

        if (!cancelled) {
          setProducts(data);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to load products.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, search]);

  // Pagination
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

  const currentProducts = products.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE,
  );

  // Update URL
  const updateParams = (params: URLSearchParams) => {
    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  // Category change
  const handleCategoryChange = (newCategory: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newCategory === "All") {
      params.delete("category");
    } else {
      params.set("category", newCategory);
    }

    params.delete("page");
    updateParams(params);
  };

  // Search change
  const handleSearchChange = (value: string) => {
    setSearch(value);

    if (currentPage !== 1) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("page");
      updateParams(params);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");

    const params = new URLSearchParams(searchParams.toString());

    params.delete("category");
    params.delete("page");

    updateParams(params);
  };

  // Change page
  const changePage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(page));

    updateParams(params);

    document.getElementById("product-list")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={category}
        onCategoryChange={handleCategoryChange}
      />

      {/* Clear Filters */}
      {hasFilters && (
        <Button
          variant="outline"
          onClick={clearFilters}
          className="flex items-center gap-2">
          <X className="size-4" />
          Clear Filters
        </Button>
      )}

      {/* Product Count */}
      <div id="product-list" className="scroll-mt-20">
        <h2 className="text-xl font-semibold">
          Products {!loading && !error && `(${products.length})`}
        </h2>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border">
              <Skeleton className="h-48 w-full rounded-none" />

              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p className="text-destructive">{error}</p>
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card py-16 text-center">
          <PackageOpen className="size-12 text-muted-foreground" />

          <h3 className="text-xl font-semibold">No products found</h3>

          <p className="text-muted-foreground">
            Try another search or category.
          </p>

          {hasFilters && (
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Product Grid */}
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {currentProducts.map((product) => (
              <ProductCard key={product._id} product={product} action="shop" />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}>
                Previous
              </Button>

              {Array.from({ length: totalPages }, (_, index) => (
                <Button
                  key={index + 1}
                  variant={currentPage === index + 1 ? "default" : "outline"}
                  onClick={() => changePage(index + 1)}>
                  {index + 1}
                </Button>
              ))}

              <Button
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() => changePage(currentPage + 1)}>
                Next
              </Button>
            </div>
          )}

          {/* Page Information */}
          {currentProducts.length > 0 && (
            <p className="text-center text-sm text-muted-foreground">
              Showing {startIndex + 1}–
              {Math.min(startIndex + PRODUCTS_PER_PAGE, products.length)} of{" "}
              {products.length} products
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default ProductGrid;
