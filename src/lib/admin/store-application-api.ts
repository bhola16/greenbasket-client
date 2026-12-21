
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

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api`;

// Get all store applications
export const getStoreApplications = async (
  status?: StoreStatus,
): Promise<StoreApplication[]> => {
  const query = status ? `?status=${status}` : "";

  const res = await fetch(`${API_URL}/stores/applications${query}`, {
    cache: "no-store",
    credentials: "include",
  });

  const result = await res.json();

  if (!res.ok || !result.success) {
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
  const res = await fetch(`${API_URL}/stores/${storeId}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status,
      rejectionReason,
    }),
  });

  const result = await res.json();

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Failed to update application.");
  }

  return result.data;
};
