"use client";

import {
  DashboardSidebar,
  type DashboardRole,
} from "@/components/dashboard/DashboardSidebar";
import { authClient } from "@/lib/auth-client";
import { PanelLeftOpen } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AIAssistantWrapper from "../shared/AIAssistantWrapper";

const SIDEBAR_WIDTH = 240;

const dashboardPaths: Record<DashboardRole, string> = {
  user: "/dashboard/customer",
  customer: "/dashboard/customer",
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { data: session, isPending } = authClient.useSession();

  const pathname = usePathname();
  const router = useRouter();

  const user = session?.user;

  const role = user?.role as string | undefined;

  const dashboardRole: DashboardRole =
    role === "admin" ? "admin" : role === "manager" ? "manager" : "customer";

  const correctPath = dashboardPaths[dashboardRole];

  const isCorrectPath =
    pathname === "/dashboard" ||
    pathname === correctPath ||
    pathname.startsWith(`${correctPath}/`);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!isCorrectPath) {
      router.replace(correctPath);
    }
  }, [isPending, user, router, correctPath, isCorrectPath]);

  if (isPending || !user || !isCorrectPath) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar
        role={dashboardRole}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main
        className="min-h-screen min-w-0 p-4 transition-[margin,width] duration-300"
        style={{
          marginLeft: sidebarOpen ? SIDEBAR_WIDTH : 0,
          width: sidebarOpen ? `calc(100% - ${SIDEBAR_WIDTH}px)` : "100%",
        }}>
        {!sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="mb-4 inline-flex items-center justify-center rounded-lg border bg-background p-2 shadow-sm hover:bg-muted">
            <PanelLeftOpen className="size-5" />
          </button>
        )}

        <div className="px-2 md:px-5">{children}</div>
        {/* <AIAssistantWrapper /> */}
      </main>
    </div>
  );
}
