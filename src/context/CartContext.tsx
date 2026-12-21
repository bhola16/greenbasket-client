"use client";

import { useSession } from "@/lib/auth-client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

type CartItem = {
  productId: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  regularPrice: number;
  discountedPrice: number | null;
  storeName: string;
  stockQuantity: number;
  quantity: number;
  subtotal: number;
};

type CartContextType = {
  cart: CartItem[];
  items: CartItem[];
  cartCount: number;
  totalPrice: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  clearCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const API_URL = "/backend";

const uniqueCartItems = (items: CartItem[]): CartItem[] => {
  return Array.from(
    new Map(items.map((item) => [item.productId, item])).values(),
  );
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const userId = session?.user?.id;
  const role = session?.user?.role;

  // Fetch customer's cart
  const refreshCart = useCallback(async () => {
    if (!userId || role !== "customer") {
      setCart([]);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/cart`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load cart.");
      }

      setCart(uniqueCartItems(result.data?.items ?? []));
    } catch (error) {
      setCart([]);

      toast.error(
        error instanceof Error ? error.message : "Failed to load cart.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, role]);

  // Load cart after login
  useEffect(() => {
    if (isPending) return;

    const timeout = setTimeout(() => {
      void refreshCart();
    }, 0);

    return () => clearTimeout(timeout);
  }, [refreshCart, isPending]);

  // Add product to cart
  const addItem = async (productId: string, quantity = 1) => {
    if (isPending) {
      toast.info("Please wait while your session loads.");
      return;
    }

    if (!userId) {
      toast.error("Please login first.");
      return;
    }

    if (role !== "customer") {
      toast.error("Only customers can add products to cart.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add to cart.");
      }

      setCart(uniqueCartItems(result.data?.items ?? []));

      toast.success("Added to cart successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  // Update product quantity
  const updateItem = async (productId: string, quantity: number) => {
    const response = await fetch(`${API_URL}/api/cart/${productId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ quantity }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to update quantity.");
    }

    setCart(uniqueCartItems(result.data?.items ?? []));
  };

  // Remove product from cart
  const removeItem = async (productId: string) => {
    const response = await fetch(`${API_URL}/api/cart/${productId}`, {
      method: "DELETE",
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to remove product.");
    }

    setCart(uniqueCartItems(result.data?.items ?? []));
  };

  // Clear customer's cart
  const clearCart = async () => {
    const response = await fetch(`${API_URL}/api/cart`, {
      method: "DELETE",
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to clear cart.");
    }

    setCart([]);
  };

  // Total price
  const totalPrice = cart.reduce((total, item) => total + item.subtotal, 0);

  // Total quantity for navbar badge
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart,
        cartCount,
        totalPrice,
        loading: loading || isPending,
        refreshCart,
        addItem,
        removeItem,
        updateItem,
        clearCart,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
