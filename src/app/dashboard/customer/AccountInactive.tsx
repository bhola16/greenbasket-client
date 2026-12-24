import { ArrowRight, ShieldAlert, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function AccountInactive() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex ring-8 size-24 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-50/50 dark:bg-amber-950 dark:ring-amber-950/50">
          <ShieldAlert className="size-12 text-amber-600 dark:text-amber-400" />
        </div>

        <h1 className="mt-8 text-2xl font-bold tracking-tight">
          Account Inactive
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your account is currently inactive. Please visit your dashboard to
          request account activation before accessing your cart.
        </p>

        <Button
          nativeButton={false}
          size="lg"
          className="mt-6 w-full bg-green-600 hover:bg-green-700"
          render={<Link href="/dashboard/customer" />}>
          Go to Dashboard
          <ArrowRight className="size-4" />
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
