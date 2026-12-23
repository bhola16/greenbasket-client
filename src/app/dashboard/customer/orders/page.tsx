"use client";

import {
  CheckCircle2,
  Clock,
  Package,
  ReceiptText,
  RotateCw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  WalletCards,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import OrderCard, {
  Order,
  OrderStatus,
  PaymentStatus,
  statusLabel,
} from "@/components/shared/OrderCard";

import {
  cancelCustomerOrder,
  getCustomerOrders,
} from "@/lib/customer/customer-api";

type Filter = "ALL" | OrderStatus;
type PaymentFilter = "ALL" | PaymentStatus;

const filters: Filter[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "CANCELLED",
];

const paymentFilters: PaymentFilter[] = [
  "ALL",
  "PAID",
  "UNPAID",
  "FAILED",
];

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [error, setError] = useState("");

  const [paymentFilter, setPaymentFilter] =
    useState<PaymentFilter>("ALL");

  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Fetch customer orders
 async function fetchOrders() {
   try {
     setLoading(true);
     setError("");

     const orderList: Order[] = await getCustomerOrders();
     setOrders(orderList);
   } catch (err) {
     const message =
       err instanceof Error ? err.message : "Failed to load orders.";

     setError(message);
     toast.error(message);
   } finally {
     setLoading(false);
   }
 }

  useEffect(() => {
    void fetchOrders();
  }, []);

  // Search and filter
  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        filter === "ALL" ||
        order.orderStatus === filter ||
        order.items.some((item) => item.status === filter);

      const matchesPayment =
        paymentFilter === "ALL" ||
        order.paymentStatus === paymentFilter;

      const matchesSearch =
        order._id.toLowerCase().includes(keyword) ||
        order.items.some(
          (item) =>
            item.storeName?.toLowerCase().includes(keyword) ||
            item.name.toLowerCase().includes(keyword),
        );

      return matchesStatus && matchesPayment && matchesSearch;
    });
  }, [orders, search, filter, paymentFilter]);

  // Cancel pending and unpaid order
  async function handleCancel() {
    if (!cancelId || cancelling) return;

    const order = orders.find((o) => o._id === cancelId);

    if (
      !order ||
      order.orderStatus !== "PENDING" ||
      order.paymentStatus !== "UNPAID"
    ) {
      toast.error("This order cannot be cancelled.");
      setCancelId(null);
      return;
    }

    try {
      setCancelling(true);

      await cancelCustomerOrder(cancelId);

      toast.success("Order cancelled successfully.");

      setCancelId(null);

      await fetchOrders();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to cancel order",
      );
    } finally {
      setCancelling(false);
    }
  }

  // Order statistics
  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Pending",
      value: orders.filter(
        (o) => o.orderStatus === "PENDING",
      ).length,
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      label: "Confirmed",
      value: orders.filter(
        (o) => o.orderStatus === "CONFIRMED",
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "Processing",
      value: orders.filter(
        (o) => o.orderStatus === "PROCESSING",
      ).length,
      icon: Package,
      color: "bg-orange-100 text-orange-600",
    },
    {
      label: "Out for Delivery",
      value: orders.filter(
        (o) => o.orderStatus === "OUT_FOR_DELIVERY",
      ).length,
      icon: Truck,
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "Paid",
      value: orders.filter(
        (o) => o.paymentStatus === "PAID",
      ).length,
      icon: WalletCards,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl mb-18 space-y-7 p-4 md:p-2">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-600 to-lime-500 p-5 text-white">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
              <ShoppingBag size={14} />
              Customer Dashboard
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-white/85 md:text-base">
              Track and manage your grocery orders.
            </p>
          </div>

          <div className="hidden rounded-3xl bg-white/15 p-5 sm:block">
            <Package size={54} strokeWidth={1.3} />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border bg-card p-4 shadow-sm">
            <div className={`mb-3 w-fit rounded-xl p-3 ${stat.color}`}>
              <stat.icon size={22} />
            </div>

            <p className="text-sm text-muted-foreground">{stat.label}</p>

            <p className="mt-1 text-3xl font-bold">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="space-y-5 rounded-2xl border bg-card p-4 shadow-sm md:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <Input
              placeholder="Search order ID, store or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 rounded-xl pl-10"
            />
          </div>

          <Button
            variant="outline"
            className="h-11 rounded-xl"
            onClick={() => void fetchOrders()}
            disabled={loading}>
            <RotateCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>

        {/* Order Status Filter */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Order Status</p>

          <div className="flex flex-wrap gap-2">
            {filters.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  filter === status
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}>
                {status === "ALL" ? "All Orders" : statusLabel[status]}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Filter */}
        <div className="space-y-2 border-t pt-4">
          <p className="text-sm font-medium">Payment Status</p>

          <div className="flex flex-wrap gap-2">
            {paymentFilters.map((status) => (
              <button
                key={status}
                onClick={() => setPaymentFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  paymentFilter === status
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}>
                {status === "ALL"
                  ? "All Payments"
                  : status === "UNPAID"
                    ? "Not Paid"
                    : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Order History */}
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <ReceiptText size={22} />
          Order History
        </h2>

        <span className="text-sm text-muted-foreground">
          {filteredOrders.length} orders
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4 rounded-2xl border p-5">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center rounded-3xl border border-red-200 bg-card px-6 py-14 text-center dark:border-red-900">
          <div className="rounded-full bg-red-100 p-4 text-red-600 dark:bg-red-950 dark:text-red-400">
            <XCircle className="size-10" />
          </div>

          <h3 className="mt-5 text-xl font-semibold">
            Couldn’t load your orders
          </h3>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>

          <Button className="mt-5" onClick={() => void fetchOrders()}>
            <RotateCw className="size-4" />
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
          <div className="rounded-full bg-emerald-100 p-5 text-emerald-600">
            <ShoppingCart size={40} />
          </div>

          <h3 className="mt-5 text-xl font-semibold">No orders found</h3>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {search || filter !== "ALL" || paymentFilter !== "ALL"
              ? "Try changing your search or filters."
              : "Your grocery orders will appear here after checkout."}
          </p>

          {(search || filter !== "ALL" || paymentFilter !== "ALL") && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setFilter("ALL");
                setPaymentFilter("ALL");
              }}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {/* Order Cards */}
      {!loading &&
        !error &&
        filteredOrders.map((order) => (
          <OrderCard key={order._id} order={order} onCancel={setCancelId} />
        ))}

      {/* Cancel Confirmation */}
      <Dialog
        open={!!cancelId}
        onOpenChange={(open) => {
          if (!open && !cancelling) {
            setCancelId(null);
          }
        }}>
        <DialogContent className="rounded-2xl">
          <DialogHeader className="items-center text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle size={30} />
            </div>

            <DialogTitle className="text-xl font-bold">
              Cancel this order?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to cancel this order? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              disabled={cancelling}
              onClick={() => setCancelId(null)}>
              Keep Order
            </Button>

            <Button
              variant="destructive"
              disabled={cancelling}
              onClick={handleCancel}>
              {cancelling ? "Cancelling..." : "Yes, Cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}