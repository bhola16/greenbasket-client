import { apiFetch } from "@/lib/api-fetch";

export interface StoreManager {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "manager";
  status: "active" | "inactive";
  createdAt: string;
  activationRequestStatus?: "none" | "pending" | "approved" | "rejected";
  activationRequestedAt?: string;
}

// Get all managers
export const getManagers = async (
  signal?: AbortSignal,
): Promise<StoreManager[]> => {
  const response = await apiFetch("/api/admin/managers", {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load managers.");
  }

  return result.data;
};

// Update manager status
export const updateManagerStatus = async (
  id: string,
  status: "active" | "inactive",
): Promise<StoreManager> => {
  const response = await apiFetch(`/api/admin/managers/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update manager.");
  }

  return result.data;
};

// Review activation request
export const reviewActivationRequest = async (
  id: string,
  action: "approve" | "reject",
): Promise<StoreManager> => {
  const response = await apiFetch(
    `/api/admin/managers/${id}/activation-request`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to review request.");
  }

  return result.data;
};
