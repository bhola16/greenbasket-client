"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Flame,
  AlertCircle,
  RefreshCw,
  Package,
} from "lucide-react";
import { toast } from "sonner";

import ProductCard from "@/components/shared/Product-Card";
import { getAllProducts, type Product } from "@/lib/shop-product-api";

export default function SpecialOffers() {
  const [offers, setOffers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadOffers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllProducts();

        const discountedProducts = data
          .filter(
            (product) =>
              product.discount > 0 &&
              product.price > product.discount &&
              product.status === "available" &&
              product.stock > 0,
          )
          .sort((a, b) => b.discount - a.discount)
          .slice(0, 6);

        if (!cancelled) {
          setOffers(discountedProducts);
        }
      } catch {
        if (!cancelled) {
          setOffers([]);
          setError("Unable to load special offers. Please try again.");

          toast.error("Failed to load special offers", {
            id: "special-offers-error",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOffers();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  return (
    <section className="relative overflow-hidden bg-green-50/80 py-10 dark:bg-green-950/10 sm:py-12">
      <div className="pointer-events-none absolute -left-32 top-20 size-80 rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-500/5" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <Flame size={16} />
              Special Deals
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
              Special <span className="text-green-600">Offers</span>
            </h2>

            <p className="mt-4 max-w-xl text-base leading-7 text-gray-600 dark:text-muted-foreground">
              Save more on your everyday essentials! Explore our exclusive
              grocery deals and enjoy fresh products at amazing prices.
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
        ) : offers.length === 0 ? (
          /* Empty State */
          <div className="py-12 text-center">
            <Package className="mx-auto mb-3 size-10 text-muted-foreground" />

            <p className="text-muted-foreground">
              No special offers available right now.
            </p>
          </div>
        ) : (
          /* Offer Cards */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: (index % 3) * 0.1,
                }}>
                <ProductCard product={product} action="shop" />
              </motion.div>
            ))}
          </div>
        )}

        {/* Bottom Banner */}
        {!loading && !error && offers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-12 flex flex-col items-center justify-between gap-5 rounded-2xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-900/40 dark:bg-orange-950/20 sm:flex-row sm:px-8">
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400">
                <Clock size={25} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Don&apos;t Miss These Amazing Deals!
                </h3>

                <p className="mt-1 text-sm text-gray-600 dark:text-muted-foreground">
                  Discover more savings on your everyday groceries.
                </p>
              </div>
            </div>

            <Link
              href="/shop"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-600">
              Shop Products
              <ArrowRight size={17} />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
