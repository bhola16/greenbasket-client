import Link from "next/link";
import { XCircle, ShoppingCart, ArrowLeft } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-red-50 via-background to-background px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border bg-card shadow-xl">
        {/* Top accent */}
        <div className="h-2 bg-gradient-to-r from-red-400 to-rose-600" />

        <div className="flex flex-col items-center p-8 text-center sm:p-12">
          {/* Cancel Icon */}
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-200 dark:bg-red-900">
              <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
          </div>

          {/* Status Badge */}
          <span className="mb-4 rounded-full bg-red-100 px-4 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-400">
            Payment Cancelled
          </span>

          {/* Heading */}
          <h1 className="mb-3 text-3xl font-bold tracking-tight">
            Payment Cancelled
          </h1>

          {/* Description */}
          <p className="mb-8 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Your payment was cancelled. You can return to your cart and try
            again whenever you're ready.
          </p>

          {/* Buttons */}
          <div className="flex w-full flex-col gap-3">
            <Link
              href="/dashboard/customer/cart"
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3.5 font-semibold text-white transition-all hover:bg-green-700">
              <ShoppingCart className="h-5 w-5" />
              Back to Cart
            </Link>

            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-xl border px-6 py-3.5 font-medium transition-all hover:bg-muted">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>

          {/* Footer */}
          <p className="mt-8 text-xs text-muted-foreground">
            GreenBasket • Secure Checkout
          </p>
        </div>
      </div>
    </main>
  );
}
