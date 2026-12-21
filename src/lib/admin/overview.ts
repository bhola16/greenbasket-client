export interface AdminOverview {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  outForDeliveryOrders: number;
  totalRevenue: number;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const res = await fetch("/backend/api/admin/overview", {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch overview");
  }

  return data.data;
}
