"use client";

import { useState } from "react";
import Image from "next/image";

import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Package,
  Store,
  Truck,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "CANCELLED";

export type PaymentStatus = "PAID" | "UNPAID" | "FAILED";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  quantity: number;
  subtotal: number;
  storeName: string;

  // Individual product status
  status: OrderStatus;
  updatedAt?: string;
}

export interface Order {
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
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;

  statusCounts?: Partial<Record<OrderStatus, number>>;
}

export const statusStyle: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-orange-100 text-orange-700",
  READY_FOR_DELIVERY: "bg-purple-100 text-purple-700",
  OUT_FOR_DELIVERY: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export const statusLabel: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_FOR_DELIVERY: "Ready for Delivery",
  OUT_FOR_DELIVERY: "Out for Delivery",
  CANCELLED: "Cancelled",
};

const paymentStyle: Record<PaymentStatus, string> = {
  PAID: "bg-emerald-100 text-emerald-700",
  UNPAID: "bg-orange-100 text-orange-700",
  FAILED: "bg-red-100 text-red-700",
};

const statusList: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "CANCELLED",
];

const money = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

interface OrderCardProps {
  order: Order;
  onCancel: (orderId: string) => void;
}

export default function OrderCard({ order, onCancel }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);

  const stores = [...new Set(order.items.map((item) => item.storeName))];

  const canCancel =
    order.orderStatus === "PENDING" && order.paymentStatus === "UNPAID";

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  // Count product entries by status
  const statusCounts = statusList.reduce(
    (counts, status) => {
      counts[status] = order.items.filter(
        (item) => (item.status ?? "PENDING") === status,
      ).length;

      return counts;
    },
    {} as Record<OrderStatus, number>,
  );

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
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

              {new Date(order.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge
            variant="outline"
            className={`rounded-full px-3 py-1 ${
              statusStyle[order.orderStatus]
            }`}>
            {statusLabel[order.orderStatus]}
          </Badge>

          <Badge
            variant="outline"
            className={`rounded-full px-3 py-1 ${
              paymentStyle[order.paymentStatus]
            }`}>
            <CreditCard size={13} />

            {order.paymentStatus === "UNPAID"
              ? "Not Paid"
              : order.paymentStatus}
          </Badge>
        </div>
      </div>

      {/* Order Overview */}
      <div className="space-y-4 p-5">
        {/* Stores */}
        <div className="flex items-center gap-2 text-sm">
          <Store size={16} className="text-emerald-600" />

          <span className="font-medium">{stores.join(", ")}</span>
        </div>

        {/* Order Summary */}
        <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/40 p-4">
          <div>
            <p className="text-xs text-muted-foreground">Total Amount</p>

            <p className="mt-1 text-lg font-bold text-emerald-600">
              {money(order.totalPrice)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Items</p>

            <p className="mt-1 font-semibold">{totalItems}</p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Payment</p>

            <p className="mt-1 font-semibold">
              {order.paymentStatus === "UNPAID"
                ? "Not Paid"
                : order.paymentStatus}
            </p>
          </div>
        </div>

        {/* Product Status Summary */}
        {order.paymentStatus === "PAID" && (
          <div className="space-y-3 rounded-xl border p-4">
            <h4 className="flex items-center gap-2 font-semibold">
              <Truck size={18} className="text-emerald-600" />
              Product Status Summary
            </h4>

            <div className="flex flex-wrap gap-2">
              {statusList.map((status) =>
                statusCounts[status] > 0 ? (
                  <Badge
                    key={status}
                    variant="outline"
                    className={`rounded-full px-3 py-1 ${statusStyle[status]}`}>
                    {statusLabel[status]}: {statusCounts[status]}
                  </Badge>
                ) : null,
              )}
            </div>
          </div>
        )}

        {/* Product Details */}
        {expanded && (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50">
                  <tr className="border-b">
                    <th className="p-3">Product</th>
                    <th className="p-3">Quantity × Price</th>
                    <th className="p-3">Subtotal</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {order.items.map((item, index) => {
                    const itemStatus = item.status ?? "PENDING"

                    return (
                      <tr
                        key={`${item.productId}-${index}`}
                        className="border-b last:border-0">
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
                              <p className="font-semibold">{item.name}</p>

                              <p className="text-xs text-muted-foreground">
                                {item.storeName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap p-3">
                          {item.quantity} × {money(item.price)}
                        </td>

                        <td className="whitespace-nowrap p-3 font-bold text-emerald-600">
                          {money(item.subtotal)}
                        </td>

                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className={`whitespace-nowrap rounded-full px-3 py-1 ${
                              statusStyle[itemStatus]
                            }`}>
                            {statusLabel[itemStatus]}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Delivery Address */}
            <div className="rounded-xl border p-4">
              <h4 className="mb-2 font-semibold">Delivery Address</h4>

              <p className="text-sm">{order.deliveryAddress.customerName}</p>

              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.contactNumber}
              </p>

              <p className="text-sm text-muted-foreground">
                {order.deliveryAddress.address}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => setExpanded(!expanded)}>
            {expanded ? "Hide Details" : "View Details"}

            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </Button>

          {canCancel && (
            <Button
              variant="outline"
              className="rounded-xl border-red-200 text-red-600"
              onClick={() => onCancel(order._id)}>
              <XCircle size={16} />
              Cancel Order
            </Button>
          )}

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
}
