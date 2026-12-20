import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border p-8 text-center">
        <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600" />

        <h1 className="mb-3 text-2xl font-bold">Payment Successful!</h1>

        <p className="mb-6 text-muted-foreground">
          Thank you for your purchase. Your order is being confirmed.
        </p>

        <Link
          href="/dashboard/customer/orders"
          className="inline-block rounded-lg bg-green-600 px-6 py-3 text-white">
          View Orders
        </Link>
      </div>
    </main>
  );
}
