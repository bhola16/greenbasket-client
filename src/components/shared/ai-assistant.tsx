"use client";

import { useCart } from "@/context/CartContext";
import { useSession } from "@/lib/auth-client";
import { sendAIMessage, type ChatMessage } from "@/lib/customer/ai-api";
import { Loader2, MessageCircle, Send, Trash2, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

const suggestions = [
  "Suggest healthy breakfast groceries.",
  "Make a weekly shopping list.",
  "What can I cook with vegetables?",
  "Suggest groceries under ৳500.",
];

// Gemini Icon
function GeminiIcon({ size = 24 }: { size?: number }) {
  return (
    <Image
      src="/images/gemini.png"
      alt="Google Gemini"
      width={size}
      height={size}
      className="object-contain"
    />
  );
}

// Format AI response
const formatAIResponse = (content: string) => {
  return content
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/•\s*/g, "• ")
    .replace(/•(?=\S)/g, "• ")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/^\s*\d+\.\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

// Render AI response with product links
function AIMessageContent({ content }: { content: string }) {
  const { addItem } = useCart();
  const [addingId, setAddingId] = useState<string | null>(null);

  const productPattern = /([^\n•]+?)\s*\[PRODUCT:([a-f\d]{24})\]/gi;

  const parts: { text: string; id?: string }[] = [];

  let lastIndex = 0;
  let match;

  while ((match = productPattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        text: content.slice(lastIndex, match.index),
      });
    }

    parts.push({
      text: match[1].trim(),
      id: match[2],
    });

    lastIndex = productPattern.lastIndex;
  }

  if (lastIndex < content.length) {
    parts.push({
      text: content.slice(lastIndex),
    });
  }

  const handleAddToCart = async (id: string) => {
    if (addingId) return;

    setAddingId(id);

    try {
      await addItem(id, 1);
    } catch {
      toast.error("Failed to add product to cart.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="whitespace-pre-wrap break-words">
      {parts.map((part, index) =>
        part.id ? (
          <span key={index}>
            {" "}
            <Link
              href={`/shop/${part.id}`}
              className="font-medium text-green-700 underline underline-offset-2 hover:text-green-900">
              {part.text}
            </Link>{" "}
            <button
              type="button"
              disabled={addingId !== null}
              onClick={() => handleAddToCart(part.id!)}
              className="inline-flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
              {addingId === part.id ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add to Cart"
              )}
            </button>
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </div>
  );
}

// Customer AI Assistant Chat
function AIAssistantChat({ userId }: { userId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const { cart, cartCount, totalPrice } = useCart();
  const { data: session } = useSession();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const storageKey = `greenbasket-ai-chat-${userId}`;

  // Load current customer's chat history
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);

      if (saved) {
        const parsed = JSON.parse(saved);

        setMessages(Array.isArray(parsed) ? parsed : []);
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
      sessionStorage.removeItem(storageKey);
    } finally {
      setIsLoaded(true);
    }
  }, [storageKey]);

  // Save current customer's chat history
  useEffect(() => {
    if (!isLoaded) return;

    try {
      if (messages.length === 0) {
        sessionStorage.removeItem(storageKey);
      } else {
        sessionStorage.setItem(storageKey, JSON.stringify(messages));
      }
    } catch {
      // Continue without browser storage
    }
  }, [messages, isLoaded, storageKey]);

  // Automatically scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, loading, isOpen]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("pointerdown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  // Close popup with Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Send message
  const handleSend = async (text?: string) => {
    const userMessage = (text ?? message).trim();

    if (!userMessage || loading || !isLoaded) return;

    const previousMessages = messages;

    const updatedMessages: ChatMessage[] = [
      ...previousMessages,
      {
        role: "user",
        content: userMessage,
      },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    const cartContext = {
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
        unit: item.unit,
        storeName: item.storeName,
      })),
      cartCount,
      totalPrice,
    };

    try {
      const answer = await sendAIMessage(
        userMessage,
        previousMessages.slice(-10),
        cartContext,
      );

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      setMessages(previousMessages);
      setMessage(userMessage);
    } finally {
      setLoading(false);
    }
  };

  // Submit message
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSend();
  };

  // Clear current customer's conversation
  const handleClear = () => {
    if (loading) return;

    setMessages([]);
    setMessage("");
    sessionStorage.removeItem(storageKey);

    toast.success("Conversation cleared.");
  };

  return (
    <>
      {/* Floating Assistant Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 z-[999] flex items-center gap-2 rounded-full bg-green-600 px-3 py-2 text-sm text-white shadow-xl transition hover:scale-105 hover:bg-green-700 lg:bottom-5 lg:right-5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white lg:h-7 lg:w-7">
            <GeminiIcon size={20} />
          </div>

          <span className="font-semibold">Ask GreenBasket AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          ref={popupRef}
          className="fixed bottom-4 right-4 z-[999] flex h-[min(650px,85vh)] w-[min(520px,calc(100vw-32px))]  sm:w-[min(480px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl lg:bottom-5 lg:right-5">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-green-600 to-emerald-700 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md">
                <GeminiIcon size={30} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  GreenBasket AI
                </h2>

                <p className="text-xs text-green-100">
                  Your grocery shopping assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                disabled={loading || messages.length === 0}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-xl p-2 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40">
                <Trash2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
                className="rounded-xl p-2 transition hover:bg-white/20">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
            {/* Welcome Screen */}
            {messages.length === 0 && (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                  <GeminiIcon size={40} />
                </div>

                <h3 className="text-lg font-bold text-gray-800">
                  Hello! How can I help?
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Ask me about groceries, recipes, shopping lists, product
                  alternatives, and more.
                </p>

                <div className="mt-6 space-y-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleSend(suggestion)}
                      disabled={loading || !isLoaded}
                      className="block w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-left text-sm text-gray-700 transition hover:border-green-400 hover:bg-green-50 disabled:opacity-50">
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}>
                {/* Assistant Avatar */}
                {item.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
                    <GeminiIcon size={24} />
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    item.role === "user"
                      ? "rounded-br-sm bg-green-600 text-white"
                      : "rounded-bl-sm border border-gray-200 bg-white text-gray-700"
                  }`}>
                  {item.role === "assistant" ? (
                    <AIMessageContent
                      content={formatAIResponse(item.content)}
                    />
                  ) : (
                    item.content
                  )}
                </div>

                {/* Customer Avatar */}
                {item.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200">
                    {session?.user?.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        width={32}
                        height={32}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-gray-600" />
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Loading State */}
            {loading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
                  <GeminiIcon size={24} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl border bg-white px-4 py-3 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-4">
            <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2 transition focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-200">
              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask GreenBasket AI..."
                maxLength={2000}
                disabled={loading || !isLoaded}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!message.trim() || loading || !isLoaded}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm transition hover:bg-green-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message">
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div className="flex items-center justify-center gap-1 border-t bg-white py-2 text-xs text-gray-400">
            <MessageCircle className="h-3 w-3" />
            Powered by Google Gemini
          </div>
        </div>
      )}
    </>
  );
}

// Main Wrapper: Customer Only
export default function AIAssistant() {
  const { data: session, isPending } = useSession();

  // Hide while checking authentication
  if (isPending) return null;

  // Hide for unauthenticated users
  if (!session?.user?.id) return null;

  // Hide for managers and admins
  if (session.user.role !== "customer") return null;

  // Hide for inactive customers
  if (session.user.status !== "active") return null;

  return <AIAssistantChat key={session.user.id} userId={session.user.id} />;
}
