"use client";

import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCheck,
  CheckCircle2,
  Clock,
  Clock3,
  Loader2,
  Package,
  PackageCheck,
  PackageX,
  RefreshCw,
  Send,
  ShieldAlert,
  ShoppingBag,
  Store,
} from "lucide-react";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { authClient } from "@/lib/auth-client";

import {
  getManagerActivationStatus,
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

const INVENTORY_COLORS = ["#16a34a", "#eab308", "#ef4444", "#94a3b8"];

const ORDER_COLORS = ["#f97316", "#14b8a6", "#6366f1"];

const formatCurrency = (value: number) => `৳${value.toLocaleString("en-BD")}`;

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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index}>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-56" />
            </CardHeader>

            <CardContent>
              <Skeleton className="h-64 w-full" />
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
  const isInactive =
    session?.user?.status === "inactive" ||
    error.toLowerCase().includes("inactive");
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

  useEffect(() => {
    if (!userId || session?.user?.status !== "inactive") return;

    const fetchStatus = async () => {
      try {
        const data = await getManagerActivationStatus();

        setRequested(data.activationRequestStatus === "pending");
      } catch (error) {
        console.error("Activation status error:", error);
      }
    };

    void fetchStatus();
  }, [userId, session?.user?.status]);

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

  if (isInactive) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
          {requested ? (
            <>
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-green-50 ring-8 ring-green-50/50 dark:bg-green-950 dark:ring-green-950/50">
                <CheckCircle2 className="size-12 text-green-600 dark:text-green-400" />
              </div>

              <h1 className="mt-8 text-2xl font-bold tracking-tight">
                Activation Request Submitted
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Your activation request has been successfully submitted. Please
                wait for admin approval.
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                <Clock3 className="size-4" />
                Pending Admin Approval
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-50/50 dark:bg-amber-950 dark:ring-amber-950/50">
                <ShieldAlert className="size-12 text-amber-600 dark:text-amber-400" />
              </div>

              <h1 className="mt-8 text-2xl font-bold tracking-tight">
                Account Inactive
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Your manager account is currently inactive. Please request
                account activation to restore access to your store.
              </p>

              <Button
                size="lg"
                className="mt-6 w-full bg-green-600 hover:bg-green-700"
                disabled={requesting}
                onClick={handleActivationRequest}>
                {requesting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}

                {requesting ? "Submitting..." : "Request Account Activation"}
              </Button>
            </>
          )}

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

  // Error or access denied state
  if (error || !overview) {
    const isStoreRequired =
      error.toLowerCase().includes("store") &&
      !error.toLowerCase().includes("failed");

    return (
      <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center p-4">
        <Card className="w-full max-w-lg overflow-hidden rounded-3xl border shadow-lg">
          {/* Top Banner */}

          <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
            <div className="relative mb-3">
              <div
                className={`flex mx-auto size-24 items-center justify-center rounded-full ring-8 ${
                  isStoreRequired
                    ? "bg-amber-100 text-amber-600 ring-amber-50 dark:bg-amber-950 dark:text-amber-400 dark:ring-amber-950/50"
                    : "bg-red-100 text-red-600 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50"
                }`}>
                {isStoreRequired ? (
                  <ShieldAlert className="size-12" strokeWidth={1.5} />
                ) : (
                  <AlertCircle className="size-12" strokeWidth={1.5} />
                )}
              </div>
            </div>

            <CardTitle className="text-2xl font-bold tracking-tight">
              {isStoreRequired ? "Store Required" : "Unable to Load Overview"}
            </CardTitle>

            <CardDescription className="max-w-sm text-sm leading-relaxed">
              {isStoreRequired
                ? "You need an approved store to access your manager dashboard. Apply for a store to get started."
                : "We couldn't load your dashboard overview. Please check your internet connection and try again."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 px-6 pb-8 pt-3">
            {isStoreRequired ? (
              <Button
                nativeButton={false}
                size="lg"
                className="w-full rounded-xl bg-green-600 hover:bg-green-700"
                render={<Link href="/dashboard/manager/my-store" />}>
                <Store className="size-5" />
                Apply for a Store
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              userId && (
                <Button
                  type="button"
                  size="lg"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="w-full rounded-xl bg-green-600 hover:bg-green-700">
                  <RefreshCw
                    className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                  />

                  {refreshing ? "Retrying..." : "Try Again"}
                </Button>
              )
            )}

            <Button
              nativeButton={false}
              variant="outline"
              size="lg"
              className="w-full rounded-xl"
              render={<Link href="/dashboard/manager/my-store" />}>
              <Store className="size-4" />
              {isStoreRequired ? "View My Store" : "Go to My Store"}
            </Button>

            <p className="pt-2 text-center text-xs text-muted-foreground">
              GreenBasket Manager Dashboard
            </p>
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
      value: formatCurrency(overview.totalSales),
      icon: Banknote,
      color:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
  ];

  // Inventory distribution
  // Low-stock products are included in available products.
  const inventoryData = [
    {
      name: "Available (Normal Stock)",
      value: Math.max(
        overview.availableProducts - overview.lowStockProducts,
        0,
      ),
    },
    {
      name: "Low Stock",
      value: overview.lowStockProducts,
    },
    {
      name: "Out of Stock",
      value: overview.outOfStockProducts,
    },
    {
      name: "Other Products",
      value: Math.max(
        overview.totalProducts -
          overview.availableProducts -
          overview.outOfStockProducts,
        0,
      ),
    },
  ].filter((item) => item.value > 0);

  // Order analytics
  const orderData = [
    {
      name: "Pending",
      value: overview.pendingOrders,
    },
    {
      name: "Completed",
      value: overview.completedOrders,
    },
    {
      name: "Other",
      value: Math.max(
        overview.totalOrders -
          overview.pendingOrders -
          overview.completedOrders,
        0,
      ),
    },
  ];

  const inventoryColorMap: Record<string, string> = {
    "Available (Normal Stock)": INVENTORY_COLORS[0],
    "Low Stock": INVENTORY_COLORS[1],
    "Out of Stock": INVENTORY_COLORS[2],
    "Other Products": INVENTORY_COLORS[3],
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:mb-18 md:p-6">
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

      {/* Analytics charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Inventory distribution */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Inventory Distribution</CardTitle>

            <CardDescription>
              Product availability and stock levels.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {inventoryData.length > 0 ? (
              <>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={3}>
                        {inventoryData.map((item) => (
                          <Cell
                            key={item.name}
                            fill={inventoryColorMap[item.name]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          color: "#111827",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {inventoryData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: inventoryColorMap[item.name],
                          }}
                        />

                        <span className="text-muted-foreground">
                          {item.name}
                        </span>
                      </div>

                      <span className="font-semibold">
                        {item.value.toLocaleString("en-BD")}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No product data available.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order analytics */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Order Overview</CardTitle>

            <CardDescription>
              Distribution of paid store orders.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {overview.totalOrders > 0 ? (
              <>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={orderData}
                      margin={{
                        top: 15,
                        right: 10,
                        left: -20,
                        bottom: 5,
                      }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        opacity={0.3}
                      />

                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        cursor={{ fill: "rgba(128,128,128,0.08)" }}
                        contentStyle={{
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          color: "#111827",
                        }}
                      />

                      <Bar
                        dataKey="value"
                        name="Orders"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={65}>
                        {orderData.map((item, index) => (
                          <Cell key={item.name} fill={ORDER_COLORS[index]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {orderData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: ORDER_COLORS[index],
                          }}
                        />

                        <span className="text-muted-foreground">
                          {item.name}
                        </span>
                      </div>

                      <span className="font-semibold">
                        {item.value.toLocaleString("en-BD")}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                No order data available.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
