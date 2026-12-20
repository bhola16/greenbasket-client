"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllProducts, Product } from "@/lib/shop-product-api";
import { PackageOpen, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import CategoryFilter from "./ProductFilter";
import ProductCard from "../shared/Product-Card";

const ProductGrid = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const category = searchParams.get("category") || "All";
  const [search, setSearch] = useState("");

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

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={category}
        onCategoryChange={(newCategory) => {
          const params = new URLSearchParams(searchParams.toString());
          if (newCategory === "All") {
            params.delete("category");
          } else {
            params.set("category", newCategory);
          }
          const query = params.toString();
          router.push(query ? `${pathname}?${query}` : pathname);
        }}
      />

      {/* Product Count */}
      <h2 className="text-xl font-semibold">
        Products {!loading && !error && `(${products.length})`}
      </h2>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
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
        /* Error State */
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

          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              const params = new URLSearchParams(searchParams.toString());
              params.delete("category");
              const query = params.toString();
              router.push(query ? `${pathname}?${query}` : pathname);
            }}>
            Clear Filters
          </Button>
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 ">
          {products.map((product) => (
            // <ProductCard key={product._id} product={product} />
            <ProductCard key={product._id} product={product} action="shop"/>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
