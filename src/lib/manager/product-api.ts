const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type ProductStatus = "available" | "unavailable";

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
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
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
}

export interface UpdateProductInput {
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  unit: string;
  discount: number;
  stock: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result.data;
}

// Add product
// Add product
export async function createProduct(data: CreateProductInput) {
  const response = await fetch(`${API_URL}/api/products`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse<Product>(response);
}

// Get products belonging to a store
export async function getStoreProducts(storeId: string) {
  const response = await fetch(
    `${API_URL}/api/products/store/${encodeURIComponent(storeId)}`,
    { cache: "no-store" },
  );

  return handleResponse<Product[]>(response);
}

// Update product
export async function updateProduct(
  productId: string,
  data: UpdateProductInput,
) {
  const response = await fetch(
    `${API_URL}/api/products/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  return handleResponse<Product>(response);
}

// Delete product
export async function deleteProduct(productId: string) {
  const response = await fetch(
    `${API_URL}/api/products/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  return handleResponse<null>(response);
}