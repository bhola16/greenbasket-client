"use client";

import { useSession } from "@/lib/auth-client";
import AIAssistant from "./ai-assistant";

export default function AIAssistantWrapper() {
  const { data: session, isPending } = useSession();

  if (isPending || !session?.user) return null;

  const role = session.user.role?.toLowerCase();

  if (role !== "customer") return null;

  return <AIAssistant />;
}
