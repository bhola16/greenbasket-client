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

export const getAdminActivationStatus = async () => {
  const response = await apiFetch("/api/admin/activation-status", {
    method: "GET",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to get activation status.");
  }

  return result.data;
};

export const requestAdminActivation = async () => {
  const response = await apiFetch("/api/admin/request-activation", {
    method: "POST",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to submit request.");
  }

  return result;
};