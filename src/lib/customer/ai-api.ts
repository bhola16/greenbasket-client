import { apiFetch } from "@/lib/api-fetch";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface CartContext {
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
    unit: string;
    storeName: string;
  }[];
  cartCount: number;
  totalPrice: number;
}

interface AIResponse {
  success: boolean;
  message: string;
  data: {
    answer: string;
  };
}

export const sendAIMessage = async (
  message: string,
  history: ChatMessage[],
  cartContext: CartContext,
): Promise<string> => {
  const safeHistory = history.slice(-10).map((item) => ({
    role: item.role,
    content: item.content.slice(0, 2000),
  }));

  const response = await apiFetch("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      history: safeHistory,
      cartContext,
    }),
  });

  const result: AIResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "AI assistant is unavailable.");
  }

  return result.data.answer;
};
