import Image from "next/image";
import Link from "next/link";
import { Store, ArrowRight, Package } from "lucide-react";
import type { Product } from "@/lib/shop-product-api";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const finalPrice = Math.max(0, product.price - product.discount);
  const isAvailable = product.stock > 0 && product.status === "available";

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Product Image */}
      <div className="relative h-52 overflow-hidden bg-muted">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Category */}
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
          {product.category}
        </span>

        {/* Discount */}
        {product.discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
            Save ৳{product.discount}
          </span>
        )}
      </div>

      {/* Product Information */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        {/* Product Name */}
        <h3 className="line-clamp-2 text-xl font-bold">{product.name}</h3>

        {/* Store */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Store className="size-4 shrink-0" />
          <span className="truncate">{product.storeName}</span>
        </div>

        {/* Unit */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="size-4" />
          <span>Unit: {product.unit}</span>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-2xl font-bold text-emerald-600">
            ৳{finalPrice}
          </span>

          {product.discount > 0 && (
            <span className="text-sm text-muted-foreground line-through">
              ৳{product.price}
            </span>
          )}
        </div>

        {/* Availability */}
        <div className="flex items-center gap-2">
          <span
            className={`size-2.5 rounded-full ${
              isAvailable ? "bg-emerald-500" : "bg-red-500"
            }`}
          />

          <span
            className={`text-sm font-medium ${
              isAvailable ? "text-emerald-600" : "text-red-500"
            }`}>
            {isAvailable ? `In Stock (${product.stock})` : "Out of Stock"}
          </span>
        </div>

        {/* Divider */}
        <div className="mt-auto border-t pt-4">
          <Link
            href={`/shop/${product._id}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-emerald-700">
            View Details
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
