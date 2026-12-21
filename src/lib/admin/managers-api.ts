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

export const getManagers = async (
  signal?: AbortSignal,
): Promise<StoreManager[]> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/managers`,
    {
      credentials: "include",
      cache: "no-store",
      signal,
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load managers.");
  }

  return result.data;
};

export const updateManagerStatus = async (
  id: string,
  status: "active" | "inactive",
): Promise<StoreManager> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/managers/${id}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update manager.");
  }

  return result.data;
};

export const reviewActivationRequest = async (
  id: string,
  action: "approve" | "reject",
): Promise<StoreManager> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/managers/${id}/activation-request`,
    {
      method: "PATCH",
      credentials: "include",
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
