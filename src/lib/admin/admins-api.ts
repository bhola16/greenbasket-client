import { apiFetch } from "@/lib/api-fetch";

export interface Admin {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "admin";
  status: "active" | "inactive";
  createdAt: string;
}

export const getAdmins = async (signal?: AbortSignal): Promise<Admin[]> => {
  const response = await apiFetch("/api/admin/admins", {
    method: "GET",
    signal,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load admins.");
  }

  return result.data;
};

export const updateAdminStatus = async (
  id: string,
  status: "active" | "inactive",
): Promise<Admin> => {
  const response = await apiFetch(`/api/admin/admins/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update admin.");
  }

  return result.data;
};

export const reviewAdminActivationRequest = async (
  id: string,
  action: "approve" | "reject",
) => {
  return apiFetch(`/api/admin/admins/${id}/activation-request`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  });
};