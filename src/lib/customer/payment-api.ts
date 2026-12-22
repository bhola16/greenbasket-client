import { apiFetch } from "@/lib/api-fetch";

export interface PaymentVerification {
  orderId: string;
  paymentStatus: string;
  orderPaymentStatus: string;
  verified: boolean;
}

export const verifyPayment = async (
  sessionId: string,
): Promise<PaymentVerification> => {
  const response = await apiFetch(
    `/api/payment/verify/${encodeURIComponent(sessionId)}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Payment verification failed.");
  }

  return await response.json();
};
