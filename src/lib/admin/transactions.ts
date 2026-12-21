export type PaymentStatus = "PAID" | "UNPAID" | "FAILED";

export interface Transaction {
  transactionId: string | null;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
  paidAt?: string;
}

export async function getAdminTransactions(
  status?: PaymentStatus,
): Promise<Transaction[]> {
  const query = status ? `?status=${status}` : "";

  const res = await fetch(`/backend/api/transactions/admin${query}`, {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch transactions");
  }

  return data.data;
}
