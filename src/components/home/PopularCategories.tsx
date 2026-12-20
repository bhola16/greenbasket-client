"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getAllProducts, getProductCategories } from "@/lib/shop-product-api";



interface CategoryItem {
  name: string;
  image: string;
  count: number;
  description: string;
  href: string;
}

export function PopularCategories() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const [categoryNames, products] = await Promise.all([
          getProductCategories(),
          getAllProducts(),
        ]);

        const availableProducts = products.filter(
          (product) =>
            product.status === "available" && product.stock > 0,
        );

        const categoryItems: CategoryItem[] = categoryNames
          .map((name) => {
            const categoryProducts = availableProducts.filter(
              (product) =>
                product.category.toLowerCase() === name.toLowerCase(),
            );

            return {
              name,
              image:
                categoryProducts.find((product) => product.imageUrl)
                  ?.imageUrl || "",
              count: categoryProducts.length,
              description: `Explore our fresh ${name.toLowerCase()} collection.`,
              href: `/shop?category=${encodeURIComponent(name)}`,
            };
          })
          .filter((category) => category.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);

        if (!cancelled) {
          setCategories(categoryItems);
        }
      } catch (err) {
        console.error("Failed to fetch categories:", err);

        if (!cancelled) {
          setError("Unable to load categories. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  return (
    <section className="bg-green-50/80 py-8 dark:bg-green-950/10 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
        >
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-400">
              Explore Our Collection
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Shop by <span className="text-green-600">Categories</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600 dark:text-muted-foreground">
              Find everything you need for your kitchen from our
              carefully selected grocery categories.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center gap-2 font-semibold text-green-600 transition-colors hover:text-green-700"
          >
            View All Categories
            <ArrowUpRight size={18} />
          </Link>
        </motion.div>

        {/* Category Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-500">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-4 font-semibold text-green-600 hover:text-green-700"
            >
              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            No product categories available.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: (index % 3) * 0.1,
                }}
                whileHover={{ y: -6 }}
              >
                <Link
                  href={category.href}
                  className="group relative block h-64 overflow-hidden rounded-2xl bg-green-900 shadow-sm"
                >
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-green-800">
                      <Package size={64} className="text-white/50" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6">
                    <div>
                      <span className="mb-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        {category.count} Products
                      </span>

                      <h3 className="text-2xl font-bold text-white">
                        {category.name}
                      </h3>

                      <p className="mt-1 text-sm text-white/80">
                        {category.description}
                      </p>
                    </div>

                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-green-600 transition-colors duration-300 group-hover:bg-green-600 group-hover:text-white">
                      <ArrowUpRight size={21} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}