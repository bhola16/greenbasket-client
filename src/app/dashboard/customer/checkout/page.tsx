"use client";

import { apiFetch } from "@/lib/api-fetch";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

export default function CheckoutPage() {
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();

  const productId = searchParams.get("productId");
  const quantity = Number(searchParams.get("quantity") || 1);

  const isBuyNow = Boolean(productId);

  const handleCheckout = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>

      <form onSubmit={handleCheckout} className="space-y-4">
        <h2 className="text-xl font-semibold">Delivery Information</h2>

        <input
          type="text"
          placeholder="Customer name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full rounded-lg border p-3"
          required
        />

        <input
          type="tel"
          placeholder="Contact number"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          className="w-full rounded-lg border p-3"
          required
        />

        <textarea
          placeholder="Full delivery address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full rounded-lg border p-3"
          rows={4}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-green-600 p-3 text-white disabled:opacity-50">
          {loading ? "Processing..." : "Pay with Stripe"}
        </button>
      </form>
    </main>
  );
}
