"use client";

import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Package,
  ReceiptText,
  RotateCw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  Wallet,
  WalletCards,
  XCircle,
} from "lucide-react";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  cancelCustomerOrder,
  getCustomerOrders,
} from "@/lib/customer/customer-api";

type ProductStatus = "CONFIRMED" | "ACCEPTED" | "REJECTED" | "CANCELLED";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED";

interface OrderItem {
  productId: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  quantity: number;
  subtotal: number;
  storeName: string;
  status?: ProductStatus;
}

interface Order {
  _id: string;
  userName: string;

  deliveryAddress: {
    customerName: string;
    contactNumber: string;
    address: string;
  };

  items: OrderItem[];
  totalPrice: number;
  orderStatus: OrderStatus;
  paymentStatus: "UNPAID" | "PAID" | "FAILED";
  paymentMethod: string;
  createdAt: string;
}

type Filter = "ALL" | OrderStatus;
type PaymentFilter = "ALL" | "PAID" | "UNPAID" | "FAILED";

const filters: Filter[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
];

const paymentFilters: PaymentFilter[] = ["ALL", "PAID", "UNPAID", "FAILED"];

const money = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyle: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-700 border-blue-200",
  ACCEPTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
  REJECTED: "bg-red-100 text-red-700 border-red-200",
  CANCELLED: "bg-gray-100 text-gray-700 border-gray-200",
};

const paymentStyle = {
  PAID: "bg-emerald-100 text-emerald-700 border-emerald-200",
  UNPAID: "bg-orange-100 text-orange-700 border-orange-200",
  FAILED: "bg-red-100 text-red-700 border-red-200",
};

const productStatusStyle: Record<ProductStatus, string> = {
  ACCEPTED:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",

  REJECTED:
    "border-red-200 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",

  CONFIRMED:
    "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",

  CANCELLED:
    "border-gray-200 bg-gray-50 text-gray-700 dark:bg-gray-900 dark:text-gray-400",
};

const productStatusLabel: Record<ProductStatus, string> = {
  CONFIRMED: "Awaiting Decision",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("ALL");

  const [expanded, setExpanded] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Fetch customer orders
  async function fetchOrders() {
    try {
      setLoading(true);

      const orderList: Order[] = await getCustomerOrders();

      setOrders(orderList);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load orders",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchOrders();
  }, []);

  // Search and filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        filter === "ALL" ||
        order.orderStatus === filter ||
        ((filter === "ACCEPTED" || filter === "REJECTED") &&
          order.items.some((item) => item.status === filter));

      const matchesPayment =
        paymentFilter === "ALL" || order.paymentStatus === paymentFilter;

      const keyword = search.trim().toLowerCase();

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
        error instanceof Error ? error.message : "Failed to cancel order",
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
      value: orders.filter((o) => o.orderStatus === "PENDING").length,
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      label: "Confirmed",
      value: orders.filter((o) => o.orderStatus === "CONFIRMED").length,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "Cancelled",
      value: orders.filter((o) => o.orderStatus === "CANCELLED").length,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      label: "Paid",
      value: orders.filter((o) => o.paymentStatus === "PAID").length,
      icon: WalletCards,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Not Paid",
      value: orders.filter((o) => o.paymentStatus === "UNPAID").length,
      icon: Wallet,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-4 md:p-2">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-600 to-lime-500 p-4 text-white md:p-5">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />

        <div className="absolute -bottom-20 right-20 h-44 w-44 rounded-full bg-white/10" />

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
            className="rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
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
                {status === "ALL" ? "All Orders" : status}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Status Filter */}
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

      {/* Order List Heading */}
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

      {/* Empty State */}
      {!loading && filteredOrders.length === 0 && (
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
        filteredOrders.map((order) => {
          const isExpanded = expanded === order._id;

          const stores = [
            ...new Set(order.items.map((item) => item.storeName)),
          ];

          const canCancel =
            order.orderStatus === "PENDING" && order.paymentStatus === "UNPAID";

          const acceptedCount = order.items.filter(
            (item) => item.status === "ACCEPTED",
          ).length;

          const rejectedCount = order.items.filter(
            (item) => item.status === "REJECTED",
          ).length;

          return (
            <div
              key={order._id}
              className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                    <Package size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays size={14} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Order Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`rounded-full px-3 py-1 ${statusStyle[order.orderStatus]}`}>
                    {order.orderStatus}
                  </Badge>

                  <Badge
                    variant="outline"
                    className={`rounded-full px-3 py-1 ${paymentStyle[order.paymentStatus]}`}>
                    <CreditCard size={13} />

                    {order.paymentStatus === "UNPAID"
                      ? "NOT PAID"
                      : order.paymentStatus}
                  </Badge>
                </div>
              </div>

              {/* Order Overview */}
              <div className="space-y-4 p-5">
                {/* Stores */}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Store size={16} className="text-emerald-600" />

                  <span className="font-medium">{stores.join(", ")}</span>
                </div>

                {/* Order Summary */}
                <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/40 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Total Amount
                    </p>

                    <p className="mt-1 text-lg font-bold text-emerald-600">
                      {money(order.totalPrice)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Items</p>

                    <p className="mt-1 font-semibold">
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Payment</p>

                    <p
                      className={`mt-1 font-semibold ${
                        order.paymentStatus === "PAID"
                          ? "text-emerald-600"
                          : order.paymentStatus === "FAILED"
                            ? "text-red-600"
                            : "text-orange-600"
                      }`}>
                      {order.paymentStatus === "UNPAID"
                        ? "Not Paid"
                        : order.paymentStatus}
                    </p>
                  </div>
                </div>

                {/* Manager Decision Summary */}
                {order.paymentStatus === "PAID" && (
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="border-emerald-200 bg-emerald-100 text-emerald-700">
                      <CheckCircle2 size={13} />
                      Accepted: {acceptedCount}
                    </Badge>

                    <Badge
                      variant="outline"
                      className="border-red-200 bg-red-100 text-red-700">
                      <XCircle size={13} />
                      Rejected: {rejectedCount}
                    </Badge>
                  </div>
                )}

                {/* Expandable Details */}
                {isExpanded && (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-xl border">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50">
                          <tr className="border-b">
                            <th className="p-3 font-semibold">Product</th>
                            <th className="p-3 font-semibold">
                              Quantity × Price
                            </th>
                            <th className="p-3 font-semibold">Order Status</th>
                            <th className="p-3 font-semibold">Subtotal</th>
                          </tr>
                        </thead>

                        <tbody>
                          {order.items.map((item, index) => {
                            const status: ProductStatus =
                              item.status ??
                              (order.orderStatus === "CANCELLED"
                                ? "CANCELLED"
                                : "CONFIRMED");

                            return (
                              <tr
                                key={`${item.productId}-${index}`}
                                className="border-b last:border-0 hover:bg-muted/30">
                                {/* Product */}
                                <td className="p-3">
                                  <div className="flex items-center gap-3">
                                    {item.image && (
                                      <Image
                                        src={item.image}
                                        alt={item.name}
                                        width={64}
                                        height={64}
                                        unoptimized
                                        className="h-16 w-16 rounded-lg border object-cover"
                                      />
                                    )}

                                    <div>
                                      <p className="font-semibold">
                                        {item.name}
                                      </p>

                                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Store size={14} />
                                        {item.storeName}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                {/* Quantity × Price */}
                                <td className="whitespace-nowrap p-3 font-medium">
                                  {item.quantity} × {money(item.price)}
                                </td>

                                {/* Order Status */}
                                <td className="p-3">
                                  <Badge
                                    variant="outline"
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${productStatusStyle[status]}`}>
                                    {status === "ACCEPTED" && (
                                      <CheckCircle2 size={14} />
                                    )}
                                    {status === "REJECTED" && (
                                      <XCircle size={14} />
                                    )}
                                    {status === "CONFIRMED" && (
                                      <Clock size={14} />
                                    )}
                                    {status === "CANCELLED" && (
                                      <XCircle size={14} />
                                    )}

                                    {productStatusLabel[status]}
                                  </Badge>
                                </td>

                                {/* Subtotal */}
                                <td className="whitespace-nowrap p-3 font-bold text-emerald-600">
                                  {money(item.subtotal)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setExpanded(isExpanded ? null : order._id)}>
                    {isExpanded ? "Hide Details" : "View Details"}

                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </Button>

                  {/* Cancel Pending and Unpaid Orders */}
                  {canCancel && (
                    <Button
                      variant="outline"
                      className="rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setCancelId(order._id)}>
                      <XCircle size={16} />
                      Cancel Order
                    </Button>
                  )}

                  {/* Paid Indicator */}
                  {order.paymentStatus === "PAID" && (
                    <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                      <CheckCircle2 size={16} />
                      Payment Successful
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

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

            <DialogDescription className="text-sm text-muted-foreground">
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
