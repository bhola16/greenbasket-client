const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
  managerEmail: string;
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

export async function applyForStore(data: ApplyStoreInput) {
  const response = await fetch(`${API_URL}/api/stores/apply`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse<Store>(response);
}

export async function getMyStore(managerEmail: string) {
  const response = await fetch(
    `${API_URL}/api/stores/my/${encodeURIComponent(managerEmail)}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  return handleResponse<Store>(response);
}

export async function resubmitStoreApplication(
  managerEmail: string,
  data: UpdateStoreInput,
) {
  const response = await fetch(
    `${API_URL}/api/stores/my/${encodeURIComponent(managerEmail)}/resubmit`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  return handleResponse<Store>(response);
}
