"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { getAllProducts, type Product } from "@/lib/shop-product-api";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/shared/Product-Card";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { addItem } = useCart();
  

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const data = await getAllProducts();

        if (!cancelled) {
          setProducts(
            data
              .filter(
                (product) =>
                  product.status === "available" && product.stock > 0,
              )
              .slice(0, 6),
          );
        }
      } catch {
        if (!cancelled) {
          toast.error("Failed to load featured products.");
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
  }, []);

  const handleAddToCart = async (product: Product) => {
    if (isPending) return;

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent("/")}`);
      return;
    }

    try {
      await addItem(product._id);

      toast.success(`${product.name} added to cart!`, {
        description: "Continue exploring our fresh groceries.",
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add product to cart.",
      );
    }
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

        {/* Product Cards */}
        {loading ? (
          <div className="py-16 text-center text-muted-foreground">
            Loading featured products...
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            No featured products available.
          </div>
        ) : (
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
        <div className="mt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-green-600 px-7 py-3 font-semibold text-green-700 transition-all duration-300 hover:bg-green-600 hover:text-white dark:text-green-400">
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
