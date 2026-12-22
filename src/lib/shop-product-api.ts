import { apiFetch } from "./api-fetch";

export interface Product {
  _id: string;
  storeId: string;
  storeName: string;
  managerEmail: string;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  unit: string;
  discount: number;
  stock: number;
  status: "available" | "unavailable";
  createdAt: string;
  updatedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Get all products
export const getAllProducts = async (
  category?: string,
  search?: string,
): Promise<Product[]> => {
  const params = new URLSearchParams();

  if (category && category !== "All") {
    params.set("category", category);
  }

  if (search?.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(`${API_URL}/api/products?${params.toString()}`, {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch products.");
  }

  return result.data;
};

// Get single product
export const getProductById = async (id: string): Promise<Product> => {
  const response = await apiFetch(`/api/products/${id}`, {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch product.");
  }

  return result.data;
};

// Get product categories
export const getProductCategories = async (): Promise<string[]> => {
  const response = await fetch(`${API_URL}/api/products/categories`, {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch categories.");
  }

  return result.data;
};
