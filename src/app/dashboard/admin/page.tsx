"use client";

import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Clock3,
  LayoutDashboard,
  Package,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Area,
  AreaChart,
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

import AdminDashboardSkeleton from "@/components/dashboard/AdminDashboardSkeleton";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  getAdminActivationStatus,
  getAdminOverview,
  requestAdminActivation,
  type AdminOverview,
} from "@/lib/admin/overview";
import { useSession } from "@/lib/auth-client";

// Chart colors
const STATUS_COLORS: Record<string, string> = {
  PENDING: "#eab308",
  CONFIRMED: "#3b82f6",
  PROCESSING: "#f97316",
  READY_FOR_DELIVERY: "#a855f7",
  OUT_FOR_DELIVERY: "#06b6d4",
  DELIVERED: "#16a34a",
  COMPLETED: "#16a34a",
  CANCELLED: "#ef4444",
};

const formatStatus = (status: string) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

const formatCurrency = (value: number) =>
  `৳${value.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

// Reusable chart empty state
function ChartEmptyState() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
      <div className="rounded-full bg-muted p-4">
        <BarChart3 className="size-7 text-muted-foreground" />
      </div>

      <p className="text-sm text-muted-foreground">
        No analytics data available yet.
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: session, isPending: sessionPending } = useSession();

  const [requesting, setRequesting] = useState(false);
  const [requested, setRequested] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isInactive =
    session?.user?.status === "inactive" ||
    error?.toLowerCase().includes("inactive");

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
    if (sessionPending || isInactive) return;

    loadOverview();
  }, [sessionPending, isInactive, loadOverview]);

  useEffect(() => {
    if (!isInactive) return;

    getAdminActivationStatus()
      .then((data) => {
        setRequested(data.activationRequestStatus === "pending");
      })
      .catch(() => {});
  }, [isInactive]);

  const handleActivationRequest = async () => {
    try {
      setRequesting(true);

      await requestAdminActivation();

      setRequested(true);
      toast.success("Activation request submitted successfully.");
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

  // Prepare chart data
  const monthlyData = (overview?.monthlyAnalytics ?? []).map((item) => ({
    ...item,
    label: formatMonth(item.month),
  }));

  const statusData = (overview?.orderStatusDistribution ?? []).map((item) => ({
    ...item,
    label: formatStatus(item.status),
    color: STATUS_COLORS[item.status] ?? "#64748b",
  }));

  // Loading state

  if (isInactive) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center shadow-sm">
          <CardHeader className="items-center space-y-3 pt-8">
            {/* Status Icon */}
            <div
              className={`mx-auto flex size-24 items-center justify-center rounded-full ring-8 ${
                requested
                  ? "bg-amber-100 text-amber-600 ring-amber-50 dark:bg-amber-950"
                  : "bg-red-100 text-red-600 ring-red-50 dark:bg-red-950"
              }`}>
              {requested ? (
                <CheckCircle2 className="size-12" strokeWidth={1.5} />
              ) : (
                <ShieldAlert className="size-12" strokeWidth={1.5} />
              )}
            </div>

            {/* Status Title */}
            <CardTitle className="text-2xl">
              {requested ? "Activation Request Submitted" : "Account Inactive"}
            </CardTitle>

            {/* Status Description */}
            <CardDescription className="leading-relaxed">
              {requested
                ? "Your activation request has been submitted and is awaiting approval from another admin."
                : "Your admin account is inactive. Please request account reactivation to access the dashboard."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {requested ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 p-3 text-sm font-medium text-amber-600">
                <Clock3 className="size-4" />
                Pending Approval
              </div>
            ) : (
              <Button
                className="mt-6 w-full bg-green-600 hover:bg-green-700"
                disabled={requesting}
                onClick={handleActivationRequest}>
                {requesting ? "Submitting..." : "Request Account Activation"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  // API error
  if (error && !overview) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md overflow-hidden text-center shadow-sm">
          <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
            <div className="relative mb-3">
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-100 text-red-600 ring-8 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50">
                <AlertCircle className="size-12" strokeWidth={1.5} />
              </div>
            </div>

            <CardTitle className="text-2xl">Failed to Load Dashboard</CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            <Button
              onClick={() => loadOverview()}
              className="gap-2 bg-green-600 hover:bg-green-700">
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:mb-15">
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

            <p className="text-sm text-muted-foreground">
              Overview and analytics of your GreenBasket marketplace.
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
                    : stat.currency
                      ? formatCurrency(stat.value)
                      : stat.value.toLocaleString("en-BD")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Analytics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Dashboard Analytics</h2>

          <p className="text-sm text-muted-foreground">
            Track marketplace revenue and order performance.
          </p>
        </div>

        {/* Monthly charts */}
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          {/* Monthly Revenue */}
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>

              <CardDescription>
                Revenue generated from paid orders.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {monthlyData.length === 0 ? (
                <ChartEmptyState />
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={monthlyData}
                      margin={{
                        top: 10,
                        right: 15,
                        left: 0,
                        bottom: 0,
                      }}>
                      <defs>
                        <linearGradient
                          id="revenueGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1">
                          <stop
                            offset="5%"
                            stopColor="#16a34a"
                            stopOpacity={0.35}
                          />

                          <stop
                            offset="95%"
                            stopColor="#16a34a"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="currentColor"
                        opacity={0.12}
                      />

                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                      />

                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        width={65}
                        tickFormatter={(value) =>
                          `৳${Number(value).toLocaleString("en-BD")}`
                        }
                      />

                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value))}
                      />

                      <Area
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#16a34a"
                        strokeWidth={3}
                        fill="url(#revenueGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Monthly Orders */}
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Monthly Orders</CardTitle>

              <CardDescription>
                Number of orders placed each month.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {monthlyData.length === 0 ? (
                <ChartEmptyState />
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyData}
                      margin={{
                        top: 10,
                        right: 15,
                        left: 0,
                        bottom: 0,
                      }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="currentColor"
                        opacity={0.12}
                      />

                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                      />

                      <Tooltip />

                      <Bar
                        dataKey="orders"
                        name="Orders"
                        fill="#3b82f6"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order status distribution */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Order Status Distribution</CardTitle>

            <CardDescription>
              Breakdown of all marketplace orders by status.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {statusData.length === 0 ? (
              <ChartEmptyState />
            ) : (
              <div className="grid items-center gap-6 md:grid-cols-2">
                {/* Donut chart */}
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius="55%"
                        outerRadius="85%"
                        paddingAngle={3}>
                        {statusData.map((item) => (
                          <Cell key={item.status} fill={item.color} />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Status breakdown */}
                <div className="space-y-3">
                  {statusData.map((item) => (
                    <div
                      key={item.status}
                      className="flex items-center justify-between gap-3 rounded-lg border p-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />

                        <span className="text-sm font-medium">
                          {item.label}
                        </span>
                      </div>

                      <span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
