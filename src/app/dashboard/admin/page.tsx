"use client";

import {
  Clock,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import AdminDashboardSkeleton from "@/components/dashboard/AdminDashboardSkeleton";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminOverview, type AdminOverview } from "@/lib/admin/overview";

export default function AdminDashboard() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      try {
        const data = await getAdminOverview();
        setOverview(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const stats = [
    {
      title: "Total Customers",
      value: overview?.totalCustomers,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Store Managers",
      value: overview?.totalStoreManagers,
      icon: UserCog,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Total Stores",
      value: overview?.totalStores,
      icon: Store,
      color: "bg-orange-500/10 text-orange-600",
    },
    {
      title: "Total Products",
      value: overview?.totalProducts,
      icon: Package,
      color: "bg-cyan-500/10 text-cyan-600",
    },
    {
      title: "Total Orders",
      value: overview?.totalOrders,
      icon: ShoppingBag,
      color: "bg-indigo-500/10 text-indigo-600",
    },
    {
      title: "Pending Orders",
      value: overview?.pendingOrders,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600",
    },
    {
      title: "Out for Delivery",
      value: overview?.outForDeliveryOrders,
      icon: Truck,
      color: "bg-sky-500/10 text-sky-600",
    },
    {
      title: "Total Revenue",
      value: overview?.totalRevenue,
      icon: Wallet,
      color: "bg-green-500/10 text-green-600",
      currency: true,
    },
  ];

  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <div className="space-y-8 mb-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="rounded-2xl bg-primary/10 p-4 text-primary">
          <LayoutDashboard className="h-7 w-7" />
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>

          <p className="text-muted-foreground">
            Overview of your GreenBasket marketplace.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Marketplace Overview</h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="transition-all hover:-translate-y-1 hover:shadow-md">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                </div>

                <p className="text-3xl font-bold tracking-tight">
                  {stat.value == null
                    ? "—"
                    : `${stat.currency ? "৳" : ""}${stat.value.toLocaleString("en-BD")}`}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
