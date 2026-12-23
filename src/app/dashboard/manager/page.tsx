"use client";

import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  CheckCheck,
  Clock,
  Loader2,
  Package,
  PackageCheck,
  PackageX,
  RefreshCw,
  Send,
  ShieldAlert,
  ShoppingBag,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

import {
  getManagerOverview,
  requestAccountActivation,
  type ManagerOverview,
} from "@/lib/manager/overview-api";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Loading skeleton
function OverviewSkeleton() {
  return (
    <div className="w-full min-w-0 space-y-6 p-4 md:p-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>

              <Skeleton className="h-9 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ManagerOverviewPage() {
  const { data: session, isPending } = authClient.useSession();

  const userId = session?.user?.id;

  const [overview, setOverview] = useState<ManagerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [requesting, setRequesting] = useState(false);
  const [requested, setRequested] = useState(false);

  // Load manager overview
  const loadOverview = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");

      const data = await getManagerOverview(signal);

      if (!signal?.aborted) {
        setOverview(data);
      }
    } catch (error) {
      if (signal?.aborted) return;

      setOverview(null);

      setError(
        error instanceof Error ? error.message : "Failed to load overview.",
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      setError("Please log in to view your overview.");
      setOverview(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    loadOverview(controller.signal);

    return () => controller.abort();
  }, [userId, isPending, loadOverview]);

  // Refresh overview
  const handleRefresh = async () => {
    if (refreshing || !userId) return;

    setRefreshing(true);

    await loadOverview();
  };

  // Request account activation
  const handleActivationRequest = async () => {
    if (requesting || requested) return;

    try {
      setRequesting(true);

      const result = await requestAccountActivation();

      setRequested(true);

      toast.success(
        result.message || "Activation request submitted successfully.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit activation request.",
      );
    } finally {
      setRequesting(false);
    }
  };

  // Loading state
  if (isPending || loading) {
    return <OverviewSkeleton />;
  }

  // Inactive account state
  const isInactive = error.toLowerCase().includes("inactive");

  if (isInactive) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-8 w-8 text-destructive" />
            </div>

            <CardTitle className="text-2xl text-destructive">
              Account Inactive
            </CardTitle>

            <CardDescription>
              Your account has been deactivated. You cannot manage your store
              until your account is reactivated by the admin.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col items-center gap-3">
            <Button
              className="gap-2"
              disabled={requesting || requested}
              onClick={handleActivationRequest}>
              {requesting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}

              {requested
                ? "Request Pending"
                : requesting
                  ? "Submitting..."
                  : "Request Account Activation"}
            </Button>

            {requested && (
              <p className="text-sm text-muted-foreground">
                Your request is waiting for admin approval.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error or access denied state
  if (error || !overview) {
    const isStoreRequired =
      error.toLowerCase().includes("store") &&
      !error.toLowerCase().includes("failed");

    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              {isStoreRequired ? (
                <ShieldAlert className="size-8 text-destructive" />
              ) : (
                <AlertCircle className="size-8 text-destructive" />
              )}
            </div>

            <CardTitle className="text-2xl">
              {isStoreRequired ? "Access Denied" : "Unable to Load Overview"}
            </CardTitle>

            <CardDescription>
              {isStoreRequired
                ? "Please apply for a store before accessing your overview."
                : error || "Overview not found."}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            {isStoreRequired ? (
              <Link
                href="/dashboard/manager/my-store"
                className="inline-flex items-center justify-center rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700">
                Apply for a Store
              </Link>
            ) : userId ? (
              <Button
                onClick={handleRefresh}
                disabled={refreshing}
                className="gap-2">
                <RefreshCw
                  className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                />

                {refreshing ? "Retrying..." : "Try Again"}
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Statistics
  const stats = [
    {
      title: "Total Products",
      value: overview.totalProducts,
      icon: Package,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    },
    {
      title: "Available Products",
      value: overview.availableProducts,
      icon: PackageCheck,
      color:
        "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400",
    },
    {
      title: "Low Stock Products",
      value: overview.lowStockProducts,
      icon: AlertTriangle,
      color:
        "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/15 dark:text-yellow-400",
    },
    {
      title: "Out of Stock Products",
      value: overview.outOfStockProducts,
      icon: PackageX,
      color: "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400",
    },
    {
      title: "Total Orders",
      value: overview.totalOrders,
      icon: ShoppingBag,
      color:
        "bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
    },
    {
      title: "Pending Orders",
      value: overview.pendingOrders,
      icon: Clock,
      color:
        "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
    },
    {
      title: "Completed Orders",
      value: overview.completedOrders,
      icon: CheckCheck,
      color: "bg-teal-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
    },
    {
      title: "Total Sales",
      value: `৳${overview.totalSales.toLocaleString("en-BD")}`,
      icon: Banknote,
      color:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
  ];

  return (
    <div className="w-full min-w-0 sm:mb-18 space-y-6 p-4 md:p-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Store Manager Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your store products, orders, and sales.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing}
          className="gap-2">
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title} className="min-w-0">
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <div className={`shrink-0 rounded-lg p-2.5 ${stat.color}`}>
                    <Icon className="size-5" />
                  </div>
                </div>

                <h2 className="mt-3 text-3xl font-bold">
                  {typeof stat.value === "number"
                    ? stat.value.toLocaleString("en-BD")
                    : stat.value}
                </h2>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
