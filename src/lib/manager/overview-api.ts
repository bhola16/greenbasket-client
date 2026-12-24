import { apiFetch } from "@/lib/api-fetch";

export interface ManagerOverview {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

export const getManagerOverview = async (
  signal?: AbortSignal,
): Promise<ManagerOverview> => {
  const response = await apiFetch("/api/manager/overview", {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    throw new Error("Invalid backend response.");
  }

  const result = await response.json();

  if (result.code === "MANAGER_INACTIVE") {
    throw new Error(
      "Your account is inactive. Please request account reactivation.",
    );
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load overview.");
  }

  return result.data;
};

export const requestAccountActivation = async () => {
  const response = await apiFetch("/api/manager/request-activation", {
    method: "POST",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to submit request.");
  }

  return result;
};

export const getManagerActivationStatus = async () => {
  const response = await apiFetch("/api/manager/activation-status", {
    method: "GET",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to get activation status.");
  }

  return result.data;
};