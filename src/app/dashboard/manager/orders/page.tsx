"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Package,
  PackageCheck,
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
import Link from "next/link";

// Status configuration
const statusConfig: Record<
  ProductStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-yellow-100 text-yellow-700",
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-blue-100 text-blue-700",
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-orange-100 text-orange-700",
  },
  READY_FOR_DELIVERY: {
    label: "Ready for Delivery",
    className: "bg-purple-100 text-purple-700",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    className: "bg-green-100 text-green-700",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700",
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

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isInactive, setIsInactive] = useState(false);
  // Load manager orders
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getManagerOrders();
        setOrders(data);
      } catch (error) {
        if (
          error instanceof OrderApiError &&
          error.code === "MANAGER_INACTIVE"
        ) {
          setIsInactive(true);
          return;
        }

        toast.error(
          error instanceof Error ? error.message : "Failed to load orders",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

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

      // Refresh orders from backend
      const updatedOrders = await getManagerOrders();
      setOrders(updatedOrders);

      toast.success("Product status updated successfully.");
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

  // All products from manager's orders
  const allProducts = orders.flatMap((order) => order.items);

  const countStatus = (status: ProductStatus) =>
    allProducts.filter((item) => item.status === status).length;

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

   if (isInactive) {
     return (
       <div className="flex min-h-[60vh] items-center justify-center p-4">
         <Card className="w-full max-w-md text-center">
           <CardHeader className="items-center">
             <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
               <ShieldAlert className="h-7 w-7 text-destructive" />
             </div>
             <CardTitle className="text-2xl text-destructive">
               Account Inactive
             </CardTitle>

             <CardDescription>
               Your account has been deactivated. You cannot manage your store
               or products until your account is reactivated by the admin.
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

  return (
    <div className="w-full min-w-0 space-y-6 p-4 md:p-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold">Order Management</h1>

        <p className="text-sm text-muted-foreground">
          Manage incoming orders and update product delivery status.{" "}
        </p>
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
        </CardHeader>

        <CardContent className="min-w-0">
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
                {loading || orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center">
                      {loading ? "Loading orders..." : "No orders found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.flatMap((order) =>
                    order.items.map((item) => {
                      const status = statusConfig[item.status];
                      const next = nextStatus[item.status];

                      const productKey = `${order._id}-${item.productId}`;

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
                              {item.image && (
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  width={48}
                                  height={48}
                                  className="h-12 w-12 shrink-0 rounded-md object-cover"
                                />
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
                          <TableCell className="whitespace-nowrap">
                            ৳{item.subtotal.toFixed(2)}
                          </TableCell>

                          {/* Payment */}
                          <TableCell>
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
                                  className="whitespace-nowrap"
                                  onClick={() =>
                                    handleStatusUpdate(
                                      order._id,
                                      item.productId,
                                      next,
                                    )
                                  }>
                                  {updatingId === productKey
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
                                  {updatingId === productKey
                                    ? "Updating..."
                                    : "Cancel"}
                                </Button>
                              )}

                              {order.paymentStatus !== "PAID" ? (
                                <span className="whitespace-nowrap text-sm text-muted-foreground">
                                  Awaiting payment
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
                    }),
                  )
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
