import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border p-8 text-center">
        <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />

        <h1 className="mb-3 text-2xl font-bold">
          Payment Cancelled
        </h1>

        <p className="mb-6 text-muted-foreground">
          Your payment was cancelled. You can return to your cart
          and try again.
        </p>

        <Link
          href="/dashboard/customer/cart"
          className="inline-block rounded-lg bg-green-600 px-6 py-3 text-white"
        >
          Back to Cart
        </Link>
      </div>
    </main>
  );
}