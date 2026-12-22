"use client";

import { useSession } from "@/lib/auth-client";
import AIAssistant from "./ai-assistant";

export default function AIAssistantWrapper() {
  const { data: session } = useSession();

  const role = session?.user?.role?.toLowerCase();

  if (role === "admin" || role === "manager" || role === "store_manager") {
    return null;
  }

  return <AIAssistant />;
}
