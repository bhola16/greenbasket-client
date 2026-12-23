"use client";

import {
  AlertCircle,
  Clock,
  LayoutDashboard,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import AdminDashboardSkeleton from "@/components/dashboard/AdminDashboardSkeleton";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { getAdminOverview, type AdminOverview } from "@/lib/admin/overview";

export default function AdminDashboard() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load dashboard overview
  const loadOverview = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const data = await getAdminOverview();

      setOverview(data);

      if (refresh) {
        toast.success("Dashboard refreshed successfully.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load dashboard overview.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  // Dashboard statistics
  const stats = [
    {
      title: "Total Customers",
      value: overview?.totalCustomers,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Store Managers",
      value: overview?.totalStoreManagers,
      icon: UserCog,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      title: "Total Stores",
      value: overview?.totalStores,
      icon: Store,
      color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
    {
      title: "Total Products",
      value: overview?.totalProducts,
      icon: Package,
      color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      title: "Total Orders",
      value: overview?.totalOrders,
      icon: ShoppingBag,
      color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      title: "Pending Orders",
      value: overview?.pendingOrders,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Out for Delivery",
      value: overview?.outForDeliveryOrders,
      icon: Truck,
      color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      title: "Total Revenue",
      value: overview?.totalRevenue,
      icon: Wallet,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
      currency: true,
    },
  ];

  // Loading skeleton
  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  // API error
  if (error && !overview) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <div className="rounded-full bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="size-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Failed to load dashboard</h2>

            <p className="text-sm text-muted-foreground">{error}</p>
          </div>

          <Button onClick={() => loadOverview()}>
            <RefreshCw className="size-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="sm:mb-15 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary/10 p-4 text-primary">
            <LayoutDashboard className="size-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="text-sm text-muted-foreground sm:text-base">
              Overview of your GreenBasket marketplace.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          disabled={refreshing}
          onClick={() => loadOverview(true)}>
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Refresh error */}
      {error && overview && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <AlertCircle className="size-5 text-destructive" />

          <p className="flex-1 text-sm text-destructive">{error}</p>

          <Button
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => loadOverview(true)}>
            Retry
          </Button>
        </div>
      )}

      {/* Marketplace statistics */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Marketplace Overview</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <stat.icon className="size-5" />
                  </div>
                </div>

                <p className="text-3xl font-bold tracking-tight">
                  {stat.value == null
                    ? "—"
                    : `${stat.currency ? "৳" : ""}${stat.value.toLocaleString(
                        "en-BD",
                      )}`}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
