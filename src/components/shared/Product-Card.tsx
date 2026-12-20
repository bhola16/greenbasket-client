"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  ShoppingCart,
  Store,
  XCircle,
} from "lucide-react";
import type { Product } from "@/lib/shop-product-api";

interface ProductCardProps {
  product: Product;
  action: "cart" | "shop" | "details";
  onAddToCart?: (product: Product) => void;
}

export default function ProductCard({
  product,
  action,
  onAddToCart,
}: ProductCardProps) {
  const isAvailable = product.status === "available" && product.stock > 0;

  const hasDiscount = product.discount > 0 && product.price > 0;

  const finalPrice = hasDiscount
    ? Math.max(0, product.price - product.discount)
    : product.price;

  const savings = product.price - finalPrice;

  const discountPercentage = hasDiscount
    ? Math.round((savings / product.price) * 100)
    : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-border dark:bg-card">
      {/* Product Image */}
      <div className="relative aspect-[5/3] overflow-hidden bg-gray-100 dark:bg-muted">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="size-16 text-muted-foreground/40" />
          </div>
        )}

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-md">
            {discountPercentage}% OFF
          </span>
        )}

        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${
            isAvailable
              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
              : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
          }`}>
          {isAvailable ? "Available" : "Out of Stock"}
        </span>
      </div>

      {/* Product Information */}
      <div className="flex flex-1 flex-col px-4 py-2">
        <span className="inline-flex w-fit rounded-full bg-green-50 px-4 py-1 text-md font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
          {product.category}
        </span>

        <h3 className="mt-2 line-clamp-1 text-xl font-bold text-gray-900 dark:text-white">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1 line-clamp-2 min-h-8 text-sm leading-5 text-gray-600 dark:text-muted-foreground">
            {product.description}
          </p>
        )}

        {/* Store, Unit and Stock */}
        <div className=" space-y-2 text-xs text-gray-500 dark:text-muted-foreground">
          <p className="flex items-center gap-2">
            <Store size={14} />
            <span className="truncate">{product.storeName}</span>
          </p>

          <p className="flex items-center gap-2">
            <Package size={14} />
            Unit: {product.unit}
          </p>

          <div className="flex items-center gap-2">
            {isAvailable ? (
              <>
                <CheckCircle2 size={14} className="text-green-600" />
                <span className="text-green-600">{product.stock} in stock</span>
              </>
            ) : (
              <>
                <XCircle size={14} className="text-red-500" />
                <span className="text-red-500">Currently unavailable</span>
              </>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-1 flex flex-wrap items-center gap-2 pt-2">
          <span className="text-2xl font-extrabold text-green-700 dark:text-green-400">
            ৳{finalPrice}
          </span>

          {hasDiscount && (
            <>
              <span className="text-sm text-gray-400 line-through">
                ৳{product.price}
              </span>

              <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-bold text-green-700 dark:bg-green-900/40 dark:text-green-400">
                Save ৳{savings}
              </span>
            </>
          )}
        </div>

        {/* Add to Cart */}
        {action === "cart" && (
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => onAddToCart?.(product)}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 dark:disabled:bg-muted">
            <ShoppingCart size={17} />
            {isAvailable ? "Add to Cart" : "Out of Stock"}
          </button>
        )}

        {/* Shop Now */}
        {action === "shop" && (
          <Link
            href={`/shop/${product._id}`}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700">
            Shop Now
            <ArrowRight size={17} />
          </Link>
        )}

        {/* View Details */}
        {action === "details" && (
          <Link
            href={`/shop/${product._id}`}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700">
            View Details
            <ArrowRight size={17} />
          </Link>
        )}
      </div>
    </article>
  );
}
