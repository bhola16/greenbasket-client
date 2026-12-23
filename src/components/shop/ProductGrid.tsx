"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllProducts, type Product } from "@/lib/shop-product-api";
import { AlertCircle, PackageOpen, RefreshCw, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import ProductGridSkeleton from "./ProductGridSkeleton";
import ProductCard from "../shared/Product-Card";
import CategoryFilter from "./ProductFilter";

const PRODUCTS_PER_PAGE = 10;

const ProductGrid = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [retry, setRetry] = useState(0);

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

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const data = await getAllProducts(category, search);

        if (!cancelled) {
          setProducts(data);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
          setError("Unable to load products. Please try again.");

          toast.error("Failed to load products", {
            id: "product-grid-error",
          });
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
  }, [category, search, retry]);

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

  // Retry API
  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetry((prev) => prev + 1);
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
          className="flex items-center gap-2"
        >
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
        <ProductGridSkeleton />
      ) : error ? (
        /* Error State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/20">
          <AlertCircle className="mb-3 size-10 text-red-500" />

          <h3 className="text-lg font-semibold text-red-600">
            Something went wrong
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

          <Button
            onClick={handleRetry}
            className="mt-4 gap-2 bg-green-600 text-white hover:bg-green-700"
          >
            <RefreshCw className="size-4" />
            Try Again
          </Button>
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
              <ProductCard
                key={product._id}
                product={product}
                action="shop"
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}
              >
                Previous
              </Button>

              {Array.from({ length: totalPages }, (_, index) => (
                <Button
                  key={index + 1}
                  variant={
                    currentPage === index + 1 ? "default" : "outline"
                  }
                  onClick={() => changePage(index + 1)}
                >
                  {index + 1}
                </Button>
              ))}

              <Button
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() => changePage(currentPage + 1)}
              >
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