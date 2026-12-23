import { apiFetch } from "@/lib/api-fetch";

export interface AdminOverview {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  outForDeliveryOrders: number;
  totalRevenue: number;

  orderStatusDistribution: {
    status: string;
    count: number;
  }[];

  monthlyAnalytics: {
    month: string;
    orders: number;
    revenue: number;
  }[];
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const res = await apiFetch("/api/admin/overview", {
    method: "GET",
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Failed to fetch overview");
  }

  return data.data;
}
