import { apiFetch } from "@/lib/api-fetch";

export type StoreStatus = "pending" | "approved" | "rejected";

export interface StoreApplication {
  _id: string;
  storeName: string;
  managerEmail: string;
  description: string;
  address: string;
  phone: string;
  status: StoreStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// Get all store applications
export const getStoreApplications = async (
  status?: StoreStatus,
): Promise<StoreApplication[]> => {
  const query = status ? `?status=${status}` : "";

  const res = await apiFetch(`/api/stores/applications${query}`, {
    method: "GET",
    cache: "no-store",
  });

  const result = await res.json();

  if (!res.ok || result.success === false) {
    throw new Error(result.message || "Failed to load applications.");
  }

  return result.data;
};

// Update application status
export const updateStoreApplicationStatus = async (
  storeId: string,
  status: StoreStatus,
  rejectionReason?: string,
): Promise<StoreApplication> => {
  const res = await apiFetch(`/api/stores/${storeId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status,
      rejectionReason,
    }),
  });

  const result = await res.json();

  if (!res.ok || result.success === false) {
    throw new Error(result.message || "Failed to update application.");
  }

  return result.data;
};
