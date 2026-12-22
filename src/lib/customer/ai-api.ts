import { apiFetch } from "@/lib/api-fetch";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
): Promise<string> => {
  const response = await apiFetch("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      history,
    }),
  });

  const result: AIResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "AI assistant is unavailable.");
  }

  return result.data.answer;
};
