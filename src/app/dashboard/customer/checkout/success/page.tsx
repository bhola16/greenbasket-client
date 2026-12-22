"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { verifyPayment } from "@/lib/customer/payment-api";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verify = async () => {
      if (!sessionId) {
        router.replace("/dashboard/customer/checkout");
        return;
      }

      try {
        const result = await verifyPayment(sessionId);

        if (!result.verified) {
          router.replace("/dashboard/customer/orders");
          return;
        }

        setVerified(true);
      } catch {
        router.replace("/dashboard/customer/checkout");
      }
    };

    verify();
  }, [sessionId, router]);

  if (!verified) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center">
        <p className="text-gray-500">Verifying your payment...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-green-50/50 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl">
        {/* Success Header */}
        <div className="relative bg-gradient-to-br from-green-500 to-emerald-600 px-6 py-12 text-center text-white">
          <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-white/20 ring-8 ring-white/10">
            <CheckCircle2 className="h-16 w-16" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Payment Successful!
          </h1>

          <p className="mt-2 text-green-50">
            Thank you for shopping with GreenBasket.
          </p>
        </div>

        {/* Order Information */}
        <div className="space-y-6 p-6 sm:p-8">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Order Placed Successfully!
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Your payment has been received successfully. Your order is now
              waiting for confirmation from the store manager.
            </p>
          </div>

          {/* Payment and Order Status */}
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-5">
            {/* Payment Status */}
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-green-100 p-2">
                <ShieldCheck className="h-5 w-5 text-green-600" />
              </div>

              <div>
                <p className="text-xs text-gray-500">Payment Status</p>

                <p className="font-medium text-green-700">Paid</p>
              </div>
            </div>

            <div className="border-t border-gray-200" />

            {/* Order Status */}
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-amber-100 p-2">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>

              <div>
                <p className="text-xs text-gray-500">Order Status</p>

                <p className="font-medium text-amber-700">Pending</p>
              </div>
            </div>

            <div className="border-t border-gray-200" />

            {/* Next Step */}
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-2">
                <Package className="h-5 w-5 text-blue-600" />
              </div>

              <div>
                <p className="text-xs text-gray-500">Next Step</p>

                <p className="font-medium text-blue-700">
                  Store Manager Confirmation
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard/customer/orders"
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3.5 font-semibold text-white transition hover:bg-green-700">
              <ShoppingBag className="h-5 w-5" />
              View My Orders
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-gray-200 px-6 py-3.5 text-center font-medium text-gray-700 transition hover:bg-gray-50">
              Continue Shopping
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400">
            Thank you for choosing GreenBasket 🌱
          </p>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
