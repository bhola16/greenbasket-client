"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Package,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  getManagerOrders,
  OrderApiError,
  updateManagerOrderStatus,
  type ManagerOrder,
  type ProductStatus,
} from "@/lib/manager/order-api";

const PRODUCTS_PER_PAGE = 10;

// Status configuration
const statusConfig: Record<
  ProductStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400",
  },
  CONFIRMED: {
    label: "Confirmed",
    className:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
  },
  PROCESSING: {
    label: "Processing",
    className:
      "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
  },
  READY_FOR_DELIVERY: {
    label: "Ready for Delivery",
    className:
      "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    className:
      "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  },
};

// Next status
const nextStatus: Partial<Record<ProductStatus, ProductStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PROCESSING",
  PROCESSING: "READY_FOR_DELIVERY",
  READY_FOR_DELIVERY: "OUT_FOR_DELIVERY",
};

// Action button labels
const actionLabels: Partial<Record<ProductStatus, string>> = {
  CONFIRMED: "Confirm",
  PROCESSING: "Process",
  READY_FOR_DELIVERY: "Mark Ready",
  OUT_FOR_DELIVERY: "Dispatch",
};

// Loading skeleton
function OrdersSkeleton() {
  return (
    <div className="w-full min-w-0 space-y-6 p-4 md:p-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 7 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-5 rounded-full" />
            </CardHeader>

            <CardContent>
              <Skeleton className="h-8 w-12" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>

        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />

          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-md" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>

              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isInactive, setIsInactive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Load manager orders
  const loadOrders = useCallback(async () => {
    try {
      setError(null);
      setIsInactive(false);

      const data = await getManagerOrders();
      setOrders(data);
    } catch (error) {
      if (error instanceof OrderApiError && error.code === "MANAGER_INACTIVE") {
        setIsInactive(true);
        return;
      }

      const message =
        error instanceof Error ? error.message : "Failed to load orders.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Refresh orders
  const handleRefresh = async () => {
    if (refreshing || updatingId) return;

    setRefreshing(true);
    await loadOrders();
  };

  // Update individual product status
  const handleStatusUpdate = async (
    orderId: string,
    productId: string,
    status: ProductStatus,
  ) => {
    if (updatingId) return;

    const productKey = `${orderId}-${productId}`;

    try {
      setUpdatingId(productKey);

      await updateManagerOrderStatus(orderId, productId, status);

      toast.success("Product status updated successfully.");

      await loadOrders();
    } catch (error) {
      if (error instanceof OrderApiError && error.code === "MANAGER_INACTIVE") {
        setIsInactive(true);
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Flatten individual products from all orders
  const allProducts = orders.flatMap((order) =>
    order.items.map((item) => ({
      order,
      item,
    })),
  );

  const countStatus = (status: ProductStatus) =>
    allProducts.filter(({ item }) => item.status === status).length;

  // Pagination calculations
  const totalProducts = allProducts.length;

  const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));

  // Keep page within valid range
  const page = Math.min(currentPage, totalPages);

  const startIndex = (page - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;

  const paginatedProducts = allProducts.slice(startIndex, endIndex);

  // Statistics
  const stats = [
    {
      title: "Total Orders",
      count: orders.length,
      icon: ShoppingBag,
    },
    {
      title: "Pending",
      count: countStatus("PENDING"),
      icon: Clock,
    },
    {
      title: "Confirmed",
      count: countStatus("CONFIRMED"),
      icon: CheckCircle,
    },
    {
      title: "Processing",
      count: countStatus("PROCESSING"),
      icon: Package,
    },
    {
      title: "Ready for Delivery",
      count: countStatus("READY_FOR_DELIVERY"),
      icon: PackageCheck,
    },
    {
      title: "Out for Delivery",
      count: countStatus("OUT_FOR_DELIVERY"),
      icon: Truck,
    },
    {
      title: "Cancelled",
      count: countStatus("CANCELLED"),
      icon: XCircle,
    },
  ];

  // Loading state
  if (loading) {
    return <OrdersSkeleton />;
  }

  // Inactive account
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
              Your account has been deactivated. You cannot manage orders until
              your account is reactivated by the admin.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Link
              href="/dashboard/manager"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // API error state
 if (error) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-md overflow-hidden text-center shadow-sm">
        
        <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
          <div className="relative mb-3">
            <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-100 text-red-600 ring-8 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50">
              <AlertCircle className="size-12" strokeWidth={1.5} />
            </div>
          </div>

          <CardTitle className="text-2xl">
            Failed to Load Orders
          </CardTitle>

          <CardDescription className="leading-relaxed">
            {error.toLowerCase().includes("fetch")
              ? "Failed to connect to the server. Please check your internet connection and try again."
              : error}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex justify-center">
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            className="gap-2 bg-green-600 hover:bg-green-700"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Retrying..." : "Try Again"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:mb-18 md:p-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order Management</h1>

          <p className="text-sm text-muted-foreground">
            Manage incoming orders and update product delivery status.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing || updatingId !== null}
          className="gap-2">
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="min-w-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>

              <stat.icon className="h-5 w-5 shrink-0 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{stat.count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Incoming orders */}
      <Card className="w-full min-w-0 overflow-hidden">
        <CardHeader>
          <CardTitle>Incoming Orders</CardTitle>

          <CardDescription>
            View customer orders and manage individual product statuses.
          </CardDescription>
        </CardHeader>

        <CardContent className="min-w-0">
          {totalProducts === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>

              <h3 className="text-lg font-semibold">No Orders Yet</h3>

              <p className="max-w-sm text-sm text-muted-foreground">
                You haven&apos;t received any orders yet. New customer orders
                will appear here.
              </p>

              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
                className="mt-2 gap-2">
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />

                {refreshing ? "Refreshing..." : "Refresh Orders"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Products table */}
              <div className="w-full overflow-x-auto rounded-md border">
                <Table className="min-w-[1150px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Subtotal</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {paginatedProducts.map(({ order, item }) => {
                      const status = statusConfig[item.status];
                      const next = nextStatus[item.status];

                      const productKey = `${order._id}-${item.productId}`;
                      const isUpdating = updatingId === productKey;

                      return (
                        <TableRow key={productKey}>
                          {/* Order ID */}
                          <TableCell className="whitespace-nowrap font-medium">
                            #{order._id.slice(-8).toUpperCase()}
                          </TableCell>

                          {/* Customer */}
                          <TableCell className="whitespace-nowrap">
                            {order.customerName}
                          </TableCell>

                          {/* Product */}
                          <TableCell>
                            <div className="flex min-w-[180px] items-center gap-3">
                              {item.image ? (
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  width={48}
                                  height={48}
                                  className="h-12 w-12 shrink-0 rounded-md object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-muted">
                                  <Package className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}

                              <div>
                                <p className="font-medium">{item.name}</p>

                                <p className="text-xs text-muted-foreground">
                                  Qty: {item.quantity}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          {/* Date */}
                          <TableCell className="whitespace-nowrap">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-GB",
                            )}
                          </TableCell>

                          {/* Subtotal */}
                          <TableCell className="whitespace-nowrap font-medium">
                            ৳{item.subtotal.toFixed(2)}
                          </TableCell>

                          {/* Payment */}
                          <TableCell>
                            <Badge
                              className={
                                order.paymentStatus === "PAID"
                                  ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                  : order.paymentStatus === "FAILED"
                                    ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                                    : "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400"
                              }>
                              {order.paymentStatus}
                            </Badge>
                          </TableCell>

                          {/* Product status */}
                          <TableCell>
                            <Badge
                              className={`whitespace-nowrap ${status.className}`}>
                              {status.label}
                            </Badge>
                          </TableCell>

                          {/* Individual actions */}
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {next && order.paymentStatus === "PAID" && (
                                <Button
                                  size="sm"
                                  disabled={updatingId !== null}
                                  className="gap-1 whitespace-nowrap"
                                  onClick={() =>
                                    handleStatusUpdate(
                                      order._id,
                                      item.productId,
                                      next,
                                    )
                                  }>
                                  {isUpdating && (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  )}

                                  {isUpdating
                                    ? "Updating..."
                                    : actionLabels[next]}
                                </Button>
                              )}

                              {item.status === "PENDING" && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={updatingId !== null}
                                  onClick={() =>
                                    handleStatusUpdate(
                                      order._id,
                                      item.productId,
                                      "CANCELLED",
                                    )
                                  }>
                                  Cancel
                                </Button>
                              )}

                              {order.paymentStatus !== "PAID" ? (
                                <span className="whitespace-nowrap text-sm text-muted-foreground">
                                  {order.paymentStatus === "FAILED"
                                    ? "Payment failed"
                                    : "Awaiting payment"}
                                </span>
                              ) : !next ? (
                                <span className="whitespace-nowrap text-sm text-muted-foreground">
                                  No action
                                </span>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                  Showing{" "}
                  <span className="font-medium text-foreground">
                    {startIndex + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium text-foreground">
                    {Math.min(endIndex, totalProducts)}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-foreground">
                    {totalProducts}
                  </span>{" "}
                  products
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {/* Previous */}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1 || refreshing || updatingId !== null}
                    onClick={() => setCurrentPage(page - 1)}
                    className="gap-1">
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  {/* Page numbers */}
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((pageNumber) => (
                    <Button
                      key={pageNumber}
                      variant={page === pageNumber ? "default" : "outline"}
                      size="sm"
                      className="min-w-9"
                      disabled={refreshing || updatingId !== null}
                      onClick={() => setCurrentPage(pageNumber)}>
                      {pageNumber}
                    </Button>
                  ))}

                  {/* Next */}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      page === totalPages || refreshing || updatingId !== null
                    }
                    onClick={() => setCurrentPage(page + 1)}
                    className="gap-1">
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
