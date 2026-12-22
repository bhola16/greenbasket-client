import { apiFetch } from "@/lib/api-fetch";

export interface Customer {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "customer";
  status: "active" | "inactive";
  createdAt: string;
}

export const getCustomers = async (
  signal?: AbortSignal,
): Promise<Customer[]> => {
  const response = await apiFetch("/api/admin/customers", {
    method: "GET",
    signal,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load customers.");
  }

  return result.data;
};

export const updateCustomerStatus = async (
  id: string,
  status: "active" | "inactive",
): Promise<Customer> => {
  const response = await apiFetch(`/api/admin/customers/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update customer.");
  }

  return result.data;
};
