const BASE_URL = "/backend/api/orders";

// Get customer orders
export async function getCustomerOrders() {
  const res = await fetch(BASE_URL, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load orders");
  }

  return Array.isArray(data) ? data : data.data || data.orders || [];
}

// Cancel customer order
export async function cancelCustomerOrder(orderId: string) {
  const res = await fetch(`${BASE_URL}/${orderId}/cancel`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to cancel order");
  }

  return data;
}
