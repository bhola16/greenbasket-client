import { apiFetch } from "@/lib/api-fetch";

export interface CustomerOverview {
  totalOrders: number;
  pendingOrders: number;
  activeOrders: number;
  cancelledOrders: number;
  totalSpent: number;

  orderStatus: {
    name: string;
    value: number;
  }[];

  monthlySpending: {
    month: string;
    total: number;
    orders: number;
  }[];

  recentOrders: {
    _id: string;
    totalPrice: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
  }[];
}

export async function getCustomerOverview(
  signal?: AbortSignal,
): Promise<CustomerOverview> {
  const res = await apiFetch("/api/orders/overview", {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Failed to load overview.");
  }

  return data.data;
}

// Get customer orders
export async function getCustomerOrders() {
  const res = await apiFetch("/api/orders", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load orders");
  }

  return data.data || [];
}

// Cancel customer order
export async function cancelCustomerOrder(orderId: string) {
  const res = await apiFetch(`/api/orders/${orderId}/cancel`, {
    method: "PATCH",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to cancel order");
  }

  return data;
}


export const getActivationStatus = async () => {
  const res = await apiFetch("/api/customer/activation-status", {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch activation status.");
  }

  return res.json();
};

export const requestCustomerActivation = async () => {
  const res = await apiFetch("/api/customer/request-activation", {
    method: "POST",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to submit activation request.");
  }

  return data;
};