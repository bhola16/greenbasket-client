import { apiFetch } from "@/lib/api-fetch";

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
