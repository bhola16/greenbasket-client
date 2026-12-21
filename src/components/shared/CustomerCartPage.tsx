"use client";

import { useCart } from "@/context/CartContext";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

export default function CustomerCartPage() {
  const { items, totalPrice, cartCount, loading, updateItem, removeItem } =
    useCart();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const isProcessing = updatingId !== null || removingId !== null;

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

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <ShoppingBag className="size-16 text-muted-foreground" />

        <h1 className="mt-5 text-2xl font-bold">Your cart is empty</h1>

        <p className="mt-2 text-muted-foreground">
          Explore our fresh groceries and add your favorites.
        </p>

        <Link
          href="/shop"
          className="mt-6 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Cart</h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Review your grocery items before checkout.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center">
              {/* Product Image */}
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <ShoppingBag className="size-8 text-muted-foreground" />
                )}
              </div>

              {/* Product Information */}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.name}</p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {item.storeName} · {item.unit}
                </p>

                <p className="mt-2 font-medium text-primary">
                  ৳{item.price.toLocaleString()} / {item.unit}
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Subtotal: ৳{item.subtotal.toLocaleString()}
                </p>
              </div>

              {/* Quantity and Remove */}
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center gap-2 rounded-lg border p-1">
                  <button
                    type="button"
                    disabled={item.quantity <= 1 || isProcessing}
                    onClick={() =>
                      handleQuantity(item.productId, item.quantity - 1)
                    }
                    className="rounded-md p-1.5 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Decrease quantity">
                    <Minus className="size-4" />
                  </button>

                  <span className="min-w-6 text-center text-sm font-semibold">
                    {updatingId === item.productId ? (
                      <Loader2 className="mx-auto size-4 animate-spin" />
                    ) : (
                      item.quantity
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={
                      item.quantity >= item.stockQuantity || isProcessing
                    }
                    onClick={() =>
                      handleQuantity(item.productId, item.quantity + 1)
                    }
                    className="rounded-md p-1.5 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Increase quantity">
                    <Plus className="size-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleRemove(item.productId)}
                  className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50">
                  {removingId === item.productId ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                  Remove
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Order Summary */}
        <aside className="h-fit rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Order Summary</h2>

          <div className="mt-5 flex justify-between text-sm">
            <span className="text-muted-foreground">Total Items</span>

            <span className="font-medium">{cartCount}</span>
          </div>

          <div className="mt-4 flex justify-between border-t pt-4">
            <span className="font-semibold">Total Price</span>

            <span className="text-xl font-bold text-primary">
              ৳{totalPrice.toLocaleString()}
            </span>
          </div>

          {isProcessing ? (
            <div className="mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground opacity-50">
              <Loader2 className="size-4 animate-spin" />
              Updating Cart...
            </div>
          ) : (
            <Link
              href="/dashboard/customer/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground hover:opacity-90">
              Proceed to Checkout
              <ArrowRight className="size-4" />
            </Link>
          )}

          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-muted-foreground hover:text-primary">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
