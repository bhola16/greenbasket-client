"use client";

import { sendAIMessage, type ChatMessage } from "@/lib/customer/ai-api";
import {
  Bot,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const suggestions = [
  "Suggest healthy breakfast groceries.",
  "Make a weekly shopping list.",
  "What can I cook with vegetables?",
  "Suggest groceries under ৳500.",
];

const formatAIResponse = (content: string) => {
  return content
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/•(?=\S)/g, "•    ")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/^\s*\d+\.\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};



function AIMessageContent({ content }: { content: string }) {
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

  return (
    <div className="whitespace-pre-wrap break-words">
      {parts.map((part, index) =>
        part.id ? (
          <Link
            key={index}
            href={`/shop/${part.id}`}
            className="font-medium text-green-700 underline underline-offset-2 hover:text-green-900">
            {part.text}
          </Link>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </div>
  );
}




export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (text?: string) => {
    const userMessage = (text ?? message).trim();

    if (!userMessage || loading) return;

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

    try {
      const answer = await sendAIMessage(
        userMessage,
        previousMessages.slice(-10),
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

      // Remove the unanswered user message so it can be retried.
      setMessages(previousMessages);
      setMessage(userMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSend();
  };

  const handleClear = () => {
    if (loading) return;
    setMessages([]);
  };

  return (
    <>
      {/* Floating Assistant Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full bg-green-600 px-5 py-4 text-white shadow-xl transition hover:scale-105 hover:bg-green-700">
          <Sparkles className="h-5 w-5" />
          <span className="font-semibold">Ask GreenBasket AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[min(650px,85vh)] w-[min(600px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-green-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/20 p-2">
                <Bot className="h-6 w-6" />
              </div>

              <div>
                <h2 className="font-bold">GreenBasket AI</h2>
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
                className="rounded-lg p-2 transition hover:bg-white/20 disabled:opacity-40">
                <Trash2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 transition hover:bg-white/20"
                aria-label="Close assistant">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
            {messages.length === 0 && (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <Sparkles className="h-8 w-8 text-green-600" />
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
                      disabled={loading}
                      className="block w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-left text-sm text-gray-700 transition hover:border-green-400 hover:bg-green-50 disabled:opacity-50">
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}>
                {item.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
                    <Bot className="h-4 w-4 text-green-700" />
                  </div>
                )}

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

                {item.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                  <Bot className="h-4 w-4 text-green-700" />
                </div>

                <div className="flex items-center gap-2 rounded-2xl border bg-white px-4 py-3 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t bg-white p-3">
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about groceries..."
              maxLength={2000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </form>

          <div className="flex items-center justify-center gap-1 border-t bg-white py-2 text-xs text-gray-400">
            <MessageCircle className="h-3 w-3" />
            Powered by Google Gemini
          </div>
        </div>
      )}
    </>
  );
}
