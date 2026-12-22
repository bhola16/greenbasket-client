import { authClient } from "@/lib/auth-client";

export const getToken = async (): Promise<string | null> => {
  try {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      console.error("JWT error:", error);
      return null;
    }

    return data.token;
  } catch (error) {
    console.error("Token request failed:", error);
    return null;
  }
};
