"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  XCircle,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/CartContext";
import { authClient } from "@/lib/auth-client";
import { getProductById, type Product } from "@/lib/shop-product-api";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const isCustomer = session?.user?.role === "customer";

  // Redirect guests to login
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      const callbackUrl = `/shop/${id}`;

      router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }
  }, [isPending, session?.user, id, router]);

  // Fetch product details
  useEffect(() => {
    if (isPending || !session?.user) return;

    let active = true;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductById(id);

        if (active) {
          setProduct(data);
          setQuantity(1);
        }
      } catch (err) {
        console.error("Product fetch error:", err);

        if (active) {
          setError("Failed to load product.");
          toast.error("Failed to load product details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProduct();

    return () => {
      active = false;
    };
  }, [id, isPending, session?.user?.id]);

  const handleBuyNow = () => {
    if (!product || !isCustomer || !isAvailable) return;

    router.push(
      `/dashboard/customer/checkout?productId=${product._id}&quantity=${quantity}`,
    );
  };

  const handleAddToCart = async () => {
    if (!product || !session?.user) return;

    if (!isCustomer) {
      toast.error("Only customers can add products to cart.");
      return;
    }

    try {
      setAdding(true);

      await addItem(product._id, quantity);
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error("Failed to add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  // Loading skeleton
  if (isPending || !session?.user || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        {/* Back to Shop */}
        <Skeleton className="mb-6 h-6 w-32" />

        <div className="grid gap-8 md:grid-cols-2">
          {/* Product Image */}
          <Skeleton className="aspect-square w-full rounded-xl" />

          {/* Product Information */}
          <div className="space-y-5">
            {/* Category */}
            <Skeleton className="h-7 w-24 rounded-full" />

            {/* Product Name */}
            <Skeleton className="h-10 w-3/4" />

            {/* Price */}
            <Skeleton className="h-8 w-40" />

            {/* Store */}
            <Skeleton className="h-6 w-48" />

            {/* Availability */}
            <Skeleton className="h-6 w-36" />

            {/* Description */}
            <div className="space-y-2">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>

            {/* Quantity */}
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-4 w-40" />

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>

            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-4 px-4 py-20">
        <XCircle className="h-12 w-12 text-red-500" />

        <h2 className="text-xl font-semibold">Failed to load product</h2>

        <p className="text-muted-foreground">Please try again later.</p>

        <Button onClick={() => window.location.reload()}>Try Again</Button>

        <Link href="/shop" className="text-sm text-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  // Fixed amount discount
  const regularPrice = product.price;

  const discountedPrice =
    product.discount > 0 ? Math.max(0, product.price - product.discount) : null;

  const finalPrice = discountedPrice ?? regularPrice;

  const isAvailable = product.status === "available" && product.stock > 0;

  return (
    <div className="mx-auto sm:mb-15 max-w-6xl px-4 py-10">
      {/* Back to Shop */}
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />

          {product.discount > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-red-500 px-3 py-1 text-sm font-medium text-white">
              Save ৳{product.discount}
            </span>
          )}
        </div>

        {/* Product Information */}
        <div className="space-y-5">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            {product.category}
          </span>

          <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>

          {/* Price */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-green-600">
              ৳{finalPrice.toFixed(2)}
            </span>

            {discountedPrice !== null && (
              <span className="text-lg text-muted-foreground line-through">
                ৳{regularPrice.toFixed(2)}
              </span>
            )}

            <span className="text-sm text-muted-foreground">
              / {product.unit}
            </span>
          </div>

          {/* Store */}
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-muted-foreground" />

            <span className="font-medium">{product.storeName}</span>
          </div>

          {/* Availability */}
          {isAvailable ? (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              In Stock ({product.stock} available)
            </div>
          ) : (
            <div className="flex items-center gap-2 text-red-500">
              <XCircle className="h-5 w-5" />
              Out of Stock
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Description</h2>

            <p className="leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>

          {/* Customer-only Cart Section */}
          {isCustomer && (
            <div className="space-y-4">
              {/* Quantity */}
              {isAvailable && (
                <div className="space-y-2">
                  <p className="font-medium">Quantity</p>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={quantity <= 1 || adding}
                      onClick={() =>
                        setQuantity((prev) => Math.max(1, prev - 1))
                      }>
                      <Minus className="h-4 w-4" />
                    </Button>

                    <span className="min-w-8 text-center font-medium">
                      {quantity}
                    </span>

                    <Button
                      variant="outline"
                      size="icon"
                      disabled={quantity >= product.stock || adding}
                      onClick={() =>
                        setQuantity((prev) => Math.min(product.stock, prev + 1))
                      }>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    Subtotal: ৳{(finalPrice * quantity).toFixed(2)}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Button
                  size="lg"
                  variant="outline"
                  disabled={!isAvailable || adding}
                  onClick={handleAddToCart}>
                  <ShoppingCart className="mr-2 h-5 w-5" />

                  {adding ? "Adding..." : "Add to Cart"}
                </Button>

                <Button
                  size="lg"
                  className="bg-green-600 text-white hover:bg-green-700"
                  disabled={!isAvailable || adding}
                  onClick={handleBuyNow}>
                  <Zap className="mr-2 h-5 w-5" />
                  Buy Now
                </Button>
              </div>

              {/* View Cart */}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push("/dashboard/customer/cart")}>
                View Cart
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
