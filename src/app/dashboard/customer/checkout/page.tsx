"use client";

import { apiFetch } from "@/lib/api-fetch";
import { authClient } from "@/lib/auth-client";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AccountInactive } from "../AccountInactive";

export default function CheckoutPage() {
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();

  const productId = searchParams.get("productId");
  const quantity = Number(searchParams.get("quantity") || 1);

  const isBuyNow = Boolean(productId);

  const { data: session, isPending } = authClient.useSession();

  const isInactive = session?.user?.status === "inactive";

  useEffect(() => {
    if (!isPending && isInactive) {
      toast.error("Your account is inactive. Please request activation.", {
        id: "account-inactive",
        duration: 3000,
      });
    }
  }, [isPending, isInactive]);

  const handleCheckout = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInactive) {
      toast.error("Your account is inactive.");
      return;
    }

    setLoading(true);

    try {
      const response = await apiFetch("/api/payment/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          deliveryAddress: {
            customerName,
            contactNumber,
            address,
          },
          ...(isBuyNow && {
            buyNow: {
              productId,
              quantity,
            },
          }),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.data?.url) {
        throw new Error(result.message || "Checkout failed");
      }

      window.location.href = result.data.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full rounded-xl border bg-background px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20";

  if (isPending) {
    return (
      <main className="mx-auto max-w-2xl space-y-6 px-2 mb-5 animate-pulse">
        <div className="h-5 w-28 rounded bg-muted" />

        <div className="overflow-hidden rounded-3xl border bg-card">
          <div className="space-y-3 border-b bg-muted/30 p-6 sm:p-8">
            <div className="size-12 rounded-xl bg-muted" />
            <div className="h-9 w-36 rounded bg-muted" />
            <div className="h-4 w-3/4 rounded bg-muted" />
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="space-y-2">
              <div className="h-6 w-44 rounded bg-muted" />
              <div className="h-4 w-64 rounded bg-muted" />
            </div>

            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-12 w-full rounded-xl bg-muted" />
              </div>
            ))}

            <div className="h-20 rounded-xl bg-muted" />
            <div className="h-12 rounded-xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (isInactive) {
    return <AccountInactive />;
  }

  return (
    <main className="mx-auto max-w-2xl px-2 mb-5">
      <Link
        href="/dashboard/customer/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-green-600">
        <ArrowLeft className="size-4" />
        Back to Cart
      </Link>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-lg">
        {/* Header */}
        <div className="border-b bg-green-50 p-6 dark:bg-green-950/30 sm:p-8">
          <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-green-600 text-white">
            <CreditCard className="size-6" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Enter your delivery information to complete your order.
          </p>
        </div>

        <form onSubmit={handleCheckout} className="space-y-6 p-6 sm:p-8">
          {/* Delivery Information */}
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <MapPin className="size-5 text-green-600" />
              Delivery Information
            </h2>

            <p className="text-sm text-muted-foreground">
              Please provide your correct delivery details.
            </p>
          </div>

          {/* Customer Name */}
          <div className="space-y-2">
            <label
              htmlFor="customerName"
              className="flex items-center gap-2 text-sm font-medium">
              <User className="size-4 text-green-600" />
              Customer Name
            </label>

            <input
              id="customerName"
              type="text"
              placeholder="Enter your full name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className={inputStyle}
              required
            />
          </div>

          {/* Contact Number */}
          <div className="space-y-2">
            <label
              htmlFor="contactNumber"
              className="flex items-center gap-2 text-sm font-medium">
              <Phone className="size-4 text-green-600" />
              Contact Number
            </label>

            <input
              id="contactNumber"
              type="tel"
              placeholder="Enter your phone number"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className={inputStyle}
              required
            />
          </div>

          {/* Delivery Address */}
          <div className="space-y-2">
            <label
              htmlFor="address"
              className="flex items-center gap-2 text-sm font-medium">
              <MapPin className="size-4 text-green-600" />
              Delivery Address
            </label>

            <textarea
              id="address"
              placeholder="Enter your complete delivery address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={`${inputStyle} resize-none`}
              rows={4}
              required
            />
          </div>

          {/* Payment Method */}
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
            <div className="flex items-center gap-3">
              <CreditCard className="size-6 text-green-600" />

              <div>
                <p className="font-semibold">Stripe Payment</p>

                <p className="text-sm text-muted-foreground">
                  Secure online payment
                </p>
              </div>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white shadow-md transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="size-5" />
                Pay with Stripe
              </>
            )}
          </button>

          {/* Security Note */}
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-green-600" />
            Secure payment powered by Stripe
          </p>
        </form>
      </div>
    </main>
  );
}
