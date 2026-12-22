import { getToken } from "@/lib/get-token";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = await getToken();

  console.log("API URL:", `${API_URL}${endpoint}`);
  console.log("Token available:", !!token);

  if (!token) {
    throw new Error("Unauthorized. Please login.");
  }

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  
  return response;
};
