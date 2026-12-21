"use client";

import { useEffect, useState } from "react";
import {
  Package,
  PackageCheck,
  AlertTriangle,
  PackageX,
  ShoppingBag,
  Clock,
  CheckCheck,
  Banknote,
  Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  getManagerOverview,
  type ManagerOverview,
} from "@/lib/manager/overview-api";

export default function ManagerOverviewPage() {
  const { data: session, isPending } = authClient.useSession();

  const email = session?.user?.email;

  const [overview, setOverview] = useState<ManagerOverview | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!email) {
      setError("Please log in to view your overview.");
      setOverview(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const loadOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getManagerOverview(email, controller.signal);

        setOverview(data);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error ? error.message : "Failed to load overview.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadOverview();

    return () => {
      controller.abort();
    };
  }, [email, isPending]);

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
        {error || "Overview not found."}
      </div>
    );
  }

  const stats = [
    {
      title: "Total Products",
      value: overview.totalProducts,
      icon: Package,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Available Products",
      value: overview.availableProducts,
      icon: PackageCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Low Stock Products",
      value: overview.lowStockProducts,
      icon: AlertTriangle,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Out of Stock Products",
      value: overview.outOfStockProducts,
      icon: PackageX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Total Orders",
      value: overview.totalOrders,
      icon: ShoppingBag,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Pending Orders",
      value: overview.pendingOrders,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Completed Orders",
      value: overview.completedOrders,
      icon: CheckCheck,
      color: "bg-teal-100 text-teal-600",
    },
    {
      title: "Total Sales",
      value: `৳${overview.totalSales.toLocaleString("en-BD")}`,
      icon: Banknote,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Store Manager Overview
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Monitor your store products, orders, and sales.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>

                <div className={`rounded-lg p-2.5 ${stat.color}`}>
                  <Icon className="size-5" />
                </div>
              </div>

              <h2 className="mt-3 text-3xl font-bold">
                {typeof stat.value === "number"
                  ? stat.value.toLocaleString("en-BD")
                  : stat.value}
              </h2>
            </div>
          );
        })}
      </div>
    </div>
  );
}
