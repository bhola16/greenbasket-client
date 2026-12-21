const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED";

export interface ManagerOrder {
  _id: string;
  customerName: string;

  deliveryAddress: {
    customerName: string;
    contactNumber: string;
    address: string;
  };

  item: {
    productId: string;
    storeId: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
    subtotal: number;
    status: OrderStatus;
  };

  totalPrice: number;
  paymentStatus: "UNPAID" | "PAID" | "FAILED";
  orderStatus: OrderStatus;
  createdAt: string;
}

// Get manager orders
export const getManagerOrders = async (): Promise<ManagerOrder[]> => {
  const response = await fetch(`${API_URL}/api/orders/manager`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch orders");
  }

  return data.data;
};

// Accept or reject an individual product
export const updateManagerOrderStatus = async (
  orderId: string,
  productId: string,
  status: "ACCEPTED" | "REJECTED",
) => {
  const response = await fetch(
    `${API_URL}/api/orders/manager/${orderId}/items/${productId}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update product status");
  }

  return data;
};
