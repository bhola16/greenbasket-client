"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  ReceiptText,
  RotateCw,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerOrders } from "@/lib/customer/customer-api";
import { authClient } from "@/lib/auth-client";

interface Order {
  _id: string;
  totalPrice: number;
  orderStatus:
    | "PENDING"
    | "CONFIRMED"
    | "PROCESSING"
    | "READY_FOR_DELIVERY"
    | "OUT_FOR_DELIVERY"
    | "CANCELLED";
  paymentStatus: "UNPAID" | "PAID" | "FAILED";
  createdAt: string;
}

const statusStyle: Record<Order["orderStatus"], string> = {
  PENDING:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400",
  CONFIRMED:
    "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400",
  PROCESSING:
    "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400",
  READY_FOR_DELIVERY:
    "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-400",
  OUT_FOR_DELIVERY:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400",
  CANCELLED:
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400",
};

const paymentStyle: Record<Order["paymentStatus"], string> = {
  PAID:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400",
  UNPAID:
    "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-400",
  FAILED:
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400",
};

const money = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatStatus = (status: string) => status.replaceAll("_", " ");

export default function CustomerOverviewPage() {
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchOrders() {
    setLoading(true);
    setError("");

    try {
      const orderList: Order[] = await getCustomerOrders();

      setOrders(
        [...orderList].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        ),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load orders.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.id) {
      setOrders([]);
      setLoading(false);
      return;
    }

    void fetchOrders();
  }, [isPending, session?.user?.id]);

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
    },
    {
      label: "Pending Orders",
      value: orders.filter((o) => o.orderStatus === "PENDING").length,
      icon: Clock,
      color:
        "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
    },
    {
      label: "Active Orders",
      value: orders.filter((o) =>
        [
          "CONFIRMED",
          "PROCESSING",
          "READY_FOR_DELIVERY",
          "OUT_FOR_DELIVERY",
        ].includes(o.orderStatus),
      ).length,
      icon: Truck,
      color:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
    },
    {
      label: "Cancelled Orders",
      value: orders.filter((o) => o.orderStatus === "CANCELLED").length,
      icon: XCircle,
      color: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
    },
  ];

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="mx-auto sm:mb-15 max-w-7xl space-y-7 p-4 md:p-2">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-600 to-lime-500 p-5 text-white">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-20 h-44 w-44 rounded-full bg-white/10" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
              <ShoppingBag size={14} />
              Customer Dashboard
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Overview
            </h1>

            <p className="mt-2 text-sm text-white/85 md:text-base">
              Manage your grocery orders and track their status.
            </p>
          </div>

          <div className="hidden rounded-3xl bg-white/15 p-5 sm:block">
            <Package size={54} strokeWidth={1.3} />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className={`mb-3 w-fit rounded-xl p-3 ${stat.color}`}>
              <stat.icon size={24} />
            </div>

            <p className="text-sm text-muted-foreground">{stat.label}</p>

            <p className="mt-1 text-3xl font-bold">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="space-y-5 rounded-2xl border bg-card p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <ReceiptText size={22} className="text-emerald-600" />
              Recent Orders
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Your latest 5 grocery orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={loading || isPending || !session?.user?.id}
              onClick={() => void fetchOrders()}
              aria-label="Refresh orders">
              <RotateCw size={16} className={loading ? "animate-spin" : ""} />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/dashboard/customer/orders" />}>
              View All Orders
              <ArrowRight size={16} />
            </Button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed py-10 text-center">
            <XCircle size={36} className="text-destructive" />

            <h3 className="mt-3 font-semibold">Failed to load orders</h3>

            <p className="mt-1 text-sm text-muted-foreground">{error}</p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={() => void fetchOrders()}>
              <RotateCw size={16} />
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && recentOrders.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed py-12 text-center">
            <div className="rounded-full bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-950">
              <ShoppingBag size={36} />
            </div>

            <h3 className="mt-4 text-lg font-semibold">No orders yet</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Your recent orders will appear here.
            </p>

            <Button
              nativeButton={false}
              className="mt-4"
              render={<Link href="/shop" />}>
              Start Shopping
              <ArrowRight size={16} />
            </Button>
          </div>
        )}

        {/* Recent Orders Table */}
        {!loading && !error && recentOrders.length > 0 && (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-4 font-semibold">Order ID</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Total</th>
                  <th className="p-4 font-semibold">Order Status</th>
                  <th className="p-4 font-semibold">Payment Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap p-4">
                      <div className="flex items-center gap-2 font-medium">
                        <Package size={18} className="text-emerald-600" />
                        #{order._id.slice(-8).toUpperCase()}
                      </div>
                    </td>

                    <td className="whitespace-nowrap p-4 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap p-4 font-semibold text-emerald-600">
                      {money(order.totalPrice)}
                    </td>

                    <td className="p-4">
                      <Badge
                        variant="outline"
                        className={`rounded-full ${statusStyle[order.orderStatus] ?? ""}`}>
                        {formatStatus(order.orderStatus)}
                      </Badge>
                    </td>

                    <td className="p-4">
                      <Badge
                        variant="outline"
                        className={`rounded-full ${paymentStyle[order.paymentStatus] ?? ""}`}>
                        {order.paymentStatus === "PAID" ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <CreditCard size={12} />
                        )}

                        {order.paymentStatus === "UNPAID"
                          ? "NOT PAID"
                          : order.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}