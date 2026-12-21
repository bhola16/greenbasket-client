const API_URL = "/backend";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "CANCELLED";

export type ProductStatus = OrderStatus;

export interface ManagerOrder {
  _id: string;
  customerName: string;

  deliveryAddress: {
    customerName: string;
    contactNumber: string;
    address: string;
  };

  items: {
    productId: string;
    storeId: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
    subtotal: number;
    status: ProductStatus;
    updatedAt?: string;
  }[];

  totalPrice: number;
  paymentStatus: "UNPAID" | "PAID" | "FAILED";
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt?: string;

  statusCounts: Record<ProductStatus, number>;
}

export class OrderApiError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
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
    throw new OrderApiError(data.message || "Something went wrong.", data.code);
  }

  return data.data;
};

// Update individual product status
export const updateManagerOrderStatus = async (
  orderId: string,
  productId: string,
  status: ProductStatus,
) => {
  const response = await fetch(
    `${API_URL}/api/orders/manager/${orderId}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId,
        status,
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new OrderApiError(data.message || "Something went wrong.", data.code);
  }

  return data;
};
