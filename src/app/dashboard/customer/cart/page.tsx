"use client";

import { useCart } from "@/context/CartContext";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountInactive } from "../AccountInactive";

const money = (amount: number) =>
  `৳${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CustomerCartPage() {
  const {
    items,
    totalPrice,
    cartCount,
    loading,
    error,
    refreshCart,
    updateItem,
    removeItem,
  } = useCart();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const isProcessing = updatingId !== null || removingId !== null;
  const { data: session, isPending } = authClient.useSession();
  const isInactive = session?.user?.status === "inactive";

  useEffect(() => {
    if (isInactive) {
      toast.error("Your account is inactive. Please visit your dashboard.", {
        id: "account-inactive",
        duration: 3000,
      });
    }
  }, [isInactive]);

  const handleRetry = async () => {
    if (retrying) return;

    try {
      setRetrying(true);
      await refreshCart();
    } catch {
      toast.error("Unable to load your cart. Please try again.", {
        id: "cart-fetch-error",
      });
    } finally {
      setRetrying(false);
    }
  };

  const handleQuantity = async (productId: string, quantity: number) => {
    if (isProcessing || quantity < 1) return;

    try {
      setUpdatingId(productId);
      await updateItem(productId, quantity);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update quantity.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    if (isProcessing) return;

    try {
      setRemovingId(productId);
      await removeItem(productId);

      toast.success("Product removed from cart.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove product.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  // Loading state
  if (isPending || loading || retrying) {
    return <CartSkeleton />;
  }

  // Account inactive state
  if (isInactive) {
    return <AccountInactive />;
  }

  // Fetch error state
  if (error) {
    return <CartError onRetry={() => void handleRetry()} />;
  }

  // Empty state
  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:mb-15 md:p-2">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-600 to-lime-500 p-6 text-white">
        <div className="absolute -right-16 -top-16 size-48 rounded-full bg-white/10" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
              <ShoppingCart className="size-4" />
              Shopping Cart
            </div>

            <h1 className="text-3xl font-bold tracking-tight">My Cart</h1>

            <p className="mt-2 text-sm text-white/85">
              Review your grocery items before checkout.
            </p>
          </div>

          <div className="hidden rounded-2xl bg-white/15 p-5 sm:block">
            <ShoppingBag className="size-12" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      {/* Cart Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Cart Items */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Cart Items</h2>

            <Badge variant="secondary">{items.length} Products</Badge>
          </div>

          {items.map((item) => (
            <div
              key={item.productId}
              className="rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Product Image */}
                <Link
                  href={`/shop/${item.productId}`}
                  className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <Package className="size-8 text-muted-foreground" />
                  )}
                </Link>

                {/* Product Information */}
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/shop/${item.productId}`}
                    className="text-lg font-semibold transition-colors hover:text-primary">
                    {item.name}
                  </Link>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.storeName} · {item.unit}
                  </p>

                  <p className="mt-2 font-semibold text-green-700 dark:text-green-400">
                    {money(item.price)} / {item.unit}
                  </p>

                  <div className="mt-2">
                    {item.stockQuantity > 0 ? (
                      <Badge
                        variant="outline"
                        className="border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-400">
                        <CheckCircle2 className="mr-1 size-3" />
                        In Stock
                      </Badge>
                    ) : (
                      <Badge variant="destructive">Out of Stock</Badge>
                    )}
                  </div>
                </div>

                {/* Quantity and Remove */}
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-2 rounded-xl border bg-muted/30 p-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={item.quantity <= 1 || isProcessing}
                      onClick={() =>
                        void handleQuantity(item.productId, item.quantity - 1)
                      }
                      aria-label="Decrease quantity">
                      <Minus className="size-4" />
                    </Button>

                    <span className="min-w-7 text-center text-sm font-semibold">
                      {updatingId === item.productId ? (
                        <Loader2 className="mx-auto size-4 animate-spin" />
                      ) : (
                        item.quantity
                      )}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={
                        item.quantity >= item.stockQuantity || isProcessing
                      }
                      onClick={() =>
                        void handleQuantity(item.productId, item.quantity + 1)
                      }
                      aria-label="Increase quantity">
                      <Plus className="size-4" />
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isProcessing}
                    onClick={() => void handleRemove(item.productId)}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                    {removingId === item.productId ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                    Remove
                  </Button>
                </div>
              </div>

              {/* Subtotal */}
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-sm text-muted-foreground">Subtotal</span>

                <span className="font-bold text-green-700 dark:text-green-400">
                  {money(item.subtotal)}
                </span>
              </div>
            </div>
          ))}

          <Button
            nativeButton={false}
            variant="outline"
            render={<Link href="/shop" />}>
            <ShoppingBag className="size-4" />
            Continue Shopping
          </Button>
        </section>

        {/* Order Summary */}
        <aside className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <ShoppingCart className="size-5 text-green-600" />

            <h2 className="text-xl font-semibold">Order Summary</h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Products</span>

              <span className="font-medium">{items.length}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Quantity</span>

              <span className="font-medium">{cartCount}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>

              <span className="font-medium">{money(totalPrice)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <span className="font-semibold">Total Price</span>

            <span className="text-2xl font-bold text-green-700 dark:text-green-400">
              {money(totalPrice)}
            </span>
          </div>

          {isProcessing ? (
            <Button className="w-full" disabled>
              <Loader2 className="size-4 animate-spin" />
              Updating Cart...
            </Button>
          ) : (
            <Button
              nativeButton={false}
              className="w-full bg-green-600 hover:bg-green-700"
              size="lg"
              render={<Link href="/dashboard/customer/checkout" />}>
              Proceed to Checkout
              <ArrowRight className="size-4" />
            </Button>
          )}

          <p className="text-center text-xs text-muted-foreground">
            Review your items before completing your order.
          </p>
        </aside>
      </div>
    </div>
  );
}

// Fetch Error
function CartError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/50 dark:bg-red-950 dark:ring-red-950/50">
          <AlertCircle className="size-12 text-red-600 dark:text-red-400" />
        </div>

        <h1 className="mt-8 text-2xl font-bold tracking-tight">
          Failed to load cart
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load your shopping cart. Please check your internet
          connection and try again.
        </p>

        <Button
          type="button"
          size="lg"
          className="mt-6 w-full bg-green-600 hover:bg-green-700"
          onClick={onRetry}>
          <RefreshCw className="size-4" />
          Try Again
        </Button>

        <Button
          nativeButton={false}
          variant="outline"
          size="lg"
          className="mt-3 w-full"
          render={<Link href="/shop" />}>
          <ShoppingBag className="size-4" />
          Back to Shop
        </Button>
      </div>
    </div>
  );
}

// Empty Cart
function EmptyCart() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-green-50 ring-8 ring-green-50/50 dark:bg-green-950 dark:ring-green-950/50">
          <ShoppingBag className="size-14 text-green-600" />
        </div>

        <h1 className="mt-8 text-3xl font-bold tracking-tight">
          Your cart is empty
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Explore our marketplace and add your favorite fresh groceries to your
          cart.
        </p>

        <Button
          nativeButton={false}
          size="lg"
          className="mt-6 w-full bg-green-600 hover:bg-green-700"
          render={<Link href="/shop" />}>
          <ShoppingBag className="size-5" />
          Explore Products
          <ArrowRight className="size-4" />
        </Button>

        <p className="mt-5 text-xs text-muted-foreground">
          Fresh groceries, delivered to your doorstep.
        </p>
      </div>
    </div>
  );
}

// Cart Loading Skeleton
function CartSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-2">
      <Skeleton className="h-40 w-full rounded-3xl" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-4">
          <Skeleton className="h-7 w-32" />

          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-2xl border bg-card p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Skeleton className="size-24 shrink-0 rounded-xl" />

                <div className="flex-1 space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-24" />
                </div>

                <Skeleton className="h-10 w-28 rounded-xl" />
              </div>

              <Skeleton className="h-6 w-full" />
            </div>
          ))}
        </section>

        <aside className="h-fit space-y-5 rounded-2xl border bg-card p-5">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </aside>
      </div>
    </div>
  );
}
