"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Flame } from "lucide-react";
import { toast } from "sonner";

import ProductCard from "@/components/shared/Product-Card";
import { getAllProducts, type Product } from "@/lib/shop-product-api";

export default function SpecialOffers() {
  const [offers, setOffers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

   const loadOffers = async () => {
     try {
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
         toast.error("Failed to load special offers.");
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
  }, []);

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

        {/* Offer Cards */}
        {loading ? (
          <div className="py-16 text-center text-muted-foreground">
            Loading special offers...
          </div>
        ) : offers.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            No special offers available right now.
          </div>
        ) : (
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
        {!loading && offers.length > 0 && (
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
