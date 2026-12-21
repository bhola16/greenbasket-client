"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { ShoppingBag, Clock, CheckCircle, XCircle } from "lucide-react";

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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  getManagerOrders,
  updateManagerOrderStatus,
  type ManagerOrder,
  type OrderStatus,
} from "@/lib/manager/order-api";

type Decision = "ACCEPTED" | "REJECTED";

const statusConfig: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-700",
    },
    CONFIRMED: {
      label: "Awaiting decision",
      className: "bg-blue-100 text-blue-700",
    },
    ACCEPTED: {
      label: "Accepted",
      className: "bg-green-100 text-green-700",
    },
    REJECTED: {
      label: "Rejected",
      className: "bg-red-100 text-red-700",
    },
    CANCELLED: {
      label: "Cancelled",
      className: "bg-gray-100 text-gray-700",
    },
  };

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setOrders(await getManagerOrders());
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load orders",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

 const handleDecision = async (
   orderId: string,
   productId: string,
   status: Decision,
 ) => {
   if (updatingId) return;

   const rowId = `${orderId}-${productId}`;

   try {
     setUpdatingId(rowId);

     await updateManagerOrderStatus(orderId, productId, status);

     setOrders((previous) =>
       previous.map((order) =>
         order._id === orderId && order.item.productId === productId
           ? {
               ...order,
               orderStatus: status,
               item: {
                 ...order.item,
                 status,
               },
             }
           : order,
       ),
     );

     toast.success(
       status === "ACCEPTED"
         ? "Product accepted successfully"
         : "Product rejected successfully",
     );
   } catch (error) {
     toast.error(
       error instanceof Error
         ? error.message
         : "Failed to update product status",
     );
   } finally {
     setUpdatingId(null);
   }
 };

  const stats = [
    {
      title: "Total Products",
      count: orders.length,
      icon: ShoppingBag,
    },
    {
      title: "Awaiting Decision",
      count: orders.filter((o) => o.orderStatus === "CONFIRMED").length,
      icon: Clock,
    },
    {
      title: "Accepted",
      count: orders.filter((o) => o.orderStatus === "ACCEPTED").length,
      icon: CheckCircle,
    },
    {
      title: "Rejected",
      count: orders.filter((o) => o.orderStatus === "REJECTED").length,
      icon: XCircle,
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold">Order Management</h1>

        <p className="text-sm text-muted-foreground">
          Accept or reject individual products for your store.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>

              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{stat.count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Incoming Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Incoming Orders</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Subtotal</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading || orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center">
                      {loading ? "Loading orders..." : "No orders found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => {
                    const status = statusConfig[order.orderStatus];

                    const rowId = `${order._id}-${order.item.productId}`;

                    return (
                      <TableRow key={rowId}>
                        {/* Order ID */}
                        <TableCell className="font-medium">
                          #{order._id.slice(-8).toUpperCase()}
                        </TableCell>

                        {/* Customer */}
                        <TableCell>{order.customerName}</TableCell>

                        {/* Product */}
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {order.item.image && (
                              <Image
                                src={order.item.image}
                                alt={order.item.name}
                                width={48}
                                height={48}
                                className="rounded-md object-cover"
                              />
                            )}

                            <span className="font-medium">
                              {order.item.name}
                            </span>
                          </div>
                        </TableCell>

                        {/* Quantity */}
                        <TableCell>{order.item.quantity}</TableCell>

                        {/* Date */}
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GB",
                          )}
                        </TableCell>

                        {/* Subtotal */}
                        <TableCell>৳{order.totalPrice.toFixed(2)}</TableCell>

                        {/* Payment */}
                        <TableCell>
                          <Badge className="bg-green-100 text-green-700">
                            {order.paymentStatus}
                          </Badge>
                        </TableCell>

                        {/* Product Status */}
                        <TableCell>
                          <Badge className={status?.className}>
                            {status?.label ?? order.orderStatus}
                          </Badge>
                        </TableCell>

                        {/* Actions */}
                        <TableCell>
                          {order.orderStatus === "CONFIRMED" ? (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={updatingId !== null}
                                onClick={() =>
                                  handleDecision(
                                    order._id,
                                    order.item.productId,
                                    "ACCEPTED",
                                  )
                                }>
                                {updatingId === rowId
                                  ? "Updating..."
                                  : "Accept"}
                              </Button>

                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={updatingId !== null}
                                onClick={() =>
                                  handleDecision(
                                    order._id,
                                    order.item.productId,
                                    "REJECTED",
                                  )
                                }>
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              No action
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
