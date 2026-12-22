import { apiFetch } from "@/lib/api-fetch";

export type StoreStatus = "pending" | "approved" | "rejected";

export interface Store {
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

export interface ApplyStoreInput {
  storeName: string;
  description?: string;
  address: string;
  phone: string;
}

export interface UpdateStoreInput {
  storeName: string;
  description?: string;
  address: string;
  phone: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  code?: string;
  data: T;
}

export class StoreApiError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "StoreApiError";
    this.code = code;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    throw new StoreApiError(
      result.message || "Something went wrong.",
      result.code,
    );
  }

  return result.data;
}

// Apply for store
export async function applyForStore(data: ApplyStoreInput) {
  const response = await apiFetch("/api/stores/apply", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return handleResponse<Store>(response);
}

// Get my store
export async function getMyStore() {
  const response = await apiFetch("/api/stores/my", {
    method: "GET",
    cache: "no-store",
  });

  return handleResponse<Store>(response);
}

// Resubmit store application
export async function resubmitStoreApplication(data: UpdateStoreInput) {
  const response = await apiFetch("/api/stores/my/resubmit", {
    method: "PATCH",
    body: JSON.stringify(data),
  });

  return handleResponse<Store>(response);
}
