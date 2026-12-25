"use client";

import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Clock3,
  Loader2,
  Package,
  RefreshCw,
  Send,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  XCircle,
} from "lucide-react";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
  getActivationStatus,
  getCustomerOverview,
  requestCustomerActivation,
  type CustomerOverview,
} from "@/lib/customer/customer-api";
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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#eab308",
  CONFIRMED: "#3b82f6",
  PROCESSING: "#a855f7",
  READY_FOR_DELIVERY: "#6366f1",
  OUT_FOR_DELIVERY: "#06b6d4",
  CANCELLED: "#ef4444",
};

const formatCurrency = (value: number) => `৳${value.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function getStatusStyle(status: string) {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    case "CONFIRMED":
      return "bg-blue-100 text-blue-700";
    case "PROCESSING":
      return "bg-purple-100 text-purple-700";
    case "READY_FOR_DELIVERY":
      return "bg-indigo-100 text-indigo-700";
    case "OUT_FOR_DELIVERY":
      return "bg-cyan-100 text-cyan-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <Skeleton className="h-20 w-full" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>

      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

export default function CustomerOverviewPage() {
  const [overview, setOverview] = useState<CustomerOverview | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const { data: session, isPending } = authClient.useSession();

  const [requesting, setRequesting] = useState(false);

  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!session?.user?.id || session.user.status !== "inactive") return;

    const fetchStatus = async () => {
      try {
        const data = await getActivationStatus();

        setRequested(data.activationRequestStatus === "pending");
      } catch (error) {
        console.error("Activation status error:", error);
      }
    };

    void fetchStatus();
  }, [session?.user?.id, session?.user?.status]);

  const isInactive =
    session?.user?.status === "inactive" ||
    error.toLowerCase().includes("inactive");

  const loadOverview = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");

      const data = await getCustomerOverview(signal);

      if (!signal?.aborted) {
        setOverview(data);
      }
    } catch (error) {
      if (signal?.aborted) return;

      const message =
        error instanceof Error
          ? error.message
          : "Failed to load customer overview.";

      setError(message);
      setOverview(null);

      if (!message.toLowerCase().includes("inactive")) {
        toast.error(message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void loadOverview(controller.signal);

    return () => controller.abort();
  }, [loadOverview]);

  useEffect(() => {
    if (!isPending && isInactive) {
      toast.error("Your account is inactive. Request activation below.", {
        id: "account-inactive",
        duration: 3000,
      });
    }
  }, [isPending, isInactive]);

  const handleRefresh = async () => {
    if (refreshing) return;

    setRefreshing(true);
    await loadOverview();
  };

  const handleActivationRequest = async () => {
    if (requesting || requested) return;

    try {
      setRequesting(true);

      const result = await requestCustomerActivation();

      setRequested(true);

      toast.success(result.message);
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
                Your account is currently inactive. Please request account
                activation to restore access to your account.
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

  if (error || !overview) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive/20 shadow-sm">
          <CardContent className="flex flex-col items-center px-6 py-8 text-center">
            <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/50 dark:bg-red-950 dark:ring-red-950/50">
              <AlertCircle className="size-12 text-red-600 dark:text-red-400" />
            </div>

            <h2 className="text-2xl mt-8 font-bold tracking-tight">
              Unable to Load Overview
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              {error || "Failed to load dashboard data. Please try again."}
            </p>

            <Button
              onClick={handleRefresh}
              disabled={refreshing}
              className="mt-6 w-full bg-green-600 hover:bg-green-700">
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Retrying..." : "Try Again"}
            </Button>

            <p className="mt-5 text-xs text-muted-foreground">
              GreenBasket Customer Dashboard
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Orders",
      value: overview.totalOrders,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Orders",
      value: overview.pendingOrders,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Active Orders",
      value: overview.activeOrders,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Cancelled Orders",
      value: overview.cancelledOrders,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Total Spending",
      value: formatCurrency(overview.totalSpent),
      icon: Banknote,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 p-4 md:p-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Customer Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your orders and grocery spending.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={refreshing}
            onClick={handleRefresh}>
            <RefreshCw
              className={`mr-2 size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button nativeButton={false} render={<Link href="/shop" />}>
            <ShoppingCart className="mr-2 size-4" />
            Shop Now
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <div className={`rounded-lg p-2.5 ${stat.color}`}>
                    <Icon className="size-5" />
                  </div>
                </div>

                <h2 className="mt-3 text-3xl font-bold">{stat.value}</h2>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Order Distribution */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Order Distribution</CardTitle>
            <CardDescription>
              Distribution of your orders by status.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {overview.orderStatus.length > 0 ? (
              <>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={overview.orderStatus}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={3}>
                        {overview.orderStatus.map((item) => (
                          <Cell
                            key={item.name}
                            fill={STATUS_COLORS[item.name] || "#94a3b8"}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {overview.orderStatus.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{
                            backgroundColor:
                              STATUS_COLORS[item.name] || "#94a3b8",
                          }}
                        />

                        <span className="text-muted-foreground">
                          {item.name.replaceAll("_", " ")}
                        </span>
                      </div>

                      <span className="font-semibold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
                No order data available.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Spending */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Monthly Spending</CardTitle>
            <CardDescription>
              Your paid grocery purchases by month.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {overview.monthlySpending.length > 0 ? (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={overview.monthlySpending}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 5,
                    }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      opacity={0.3}
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                    />

                    <YAxis tick={{ fontSize: 11 }} tickLine={false} />

                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                    />

                    <Bar
                      dataKey="total"
                      name="Spending"
                      fill="#16a34a"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={60}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                No spending data available.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest five orders.</CardDescription>
            </div>

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/customer/orders" />}>
              View All
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {overview.recentOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-10">
              <Package className="size-12 text-muted-foreground" />

              <p className="text-muted-foreground">No orders yet.</p>

              <Button nativeButton={false} render={<Link href="/shop" />}>
                Start Shopping
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3">Order ID</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Total</th>
                    <th className="px-3 py-3">Order Status</th>
                    <th className="px-3 py-3">Payment</th>
                  </tr>
                </thead>

                <tbody>
                  {overview.recentOrders.map((order) => (
                    <tr key={order._id} className="border-b last:border-0">
                      <td className="px-3 py-4 font-medium">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      <td className="whitespace-nowrap px-3 py-4">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-3 py-4 font-semibold">
                        {formatCurrency(order.totalPrice)}
                      </td>

                      <td className="px-3 py-4">
                        <Badge className={getStatusStyle(order.orderStatus)}>
                          {order.orderStatus.replaceAll("_", " ")}
                        </Badge>
                      </td>

                      <td className="px-3 py-4">
                        <Badge
                          className={
                            order.paymentStatus === "PAID"
                              ? "bg-green-100 text-green-700"
                              : order.paymentStatus === "FAILED"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                          }>
                          {order.paymentStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
