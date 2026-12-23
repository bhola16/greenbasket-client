"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, AlertCircle, RefreshCw, Package } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { getAllProducts, type Product } from "@/lib/shop-product-api";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/shared/Product-Card";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { addItem } = useCart();

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllProducts();

        if (!cancelled) {
          const randomProducts = data
            .filter(
              (product) => product.status === "available" && product.stock > 0,
            )
            .sort(() => Math.random() - 0.5)
            .slice(0, 6);

          setProducts(randomProducts);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
          setError("Unable to load featured products. Please try again.");

          toast.error("Failed to load featured products", {
            id: "featured-products-error",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  const handleAddToCart = async (product: Product) => {
    if (isPending) return;

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent("/")}`);
      return;
    }

    await addItem(product._id);
  };

  return (
    <section className="bg-green-50/80 py-10 dark:bg-green-950/10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-400">
              Our Best Selection
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Featured <span className="text-green-600">Products</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600 dark:text-muted-foreground">
              Discover our handpicked selection of fresh, quality groceries at
              prices you&apos;ll love.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center gap-2 font-semibold text-green-600 transition-colors hover:text-green-700">
            Explore All Products
            <ArrowRight size={18} />
          </Link>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/20">
            <AlertCircle className="mb-3 size-10 text-red-500" />

            <h3 className="text-lg font-semibold text-red-600">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError("");
                setRetry((prev) => prev + 1);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-green-700">
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty State */
          <div className="py-12 text-center">
            <Package className="mx-auto mb-3 size-10 text-muted-foreground" />

            <p className="text-muted-foreground">
              No featured products available.
            </p>
          </div>
        ) : (
          /* Product Cards */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: (index % 3) * 0.1,
                }}>
                <ProductCard
                  product={product}
                  action="cart"
                  onAddToCart={handleAddToCart}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* View All Button */}
        {!loading && !error && products.length > 0 && (
          <div className="mt-12 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full border border-green-600 px-7 py-3 font-semibold text-green-700 transition-all duration-300 hover:bg-green-600 hover:text-white dark:text-green-400">
              View All Products
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
