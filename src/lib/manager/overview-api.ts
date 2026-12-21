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
  email: string,
  signal?: AbortSignal,
): Promise<ManagerOverview> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/manager/overview?email=${encodeURIComponent(email)}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
      signal,
    },
  );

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
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/manager/request-activation`,
    {
      method: "POST",
      credentials: "include",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to submit request.");
  }

  return result;
};