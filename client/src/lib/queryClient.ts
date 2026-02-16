import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { getAuthToken } from "./api-utils";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

function handleTokenExpiry() {
  localStorage.removeItem("user");
  sessionStorage.clear();
  window.location.href = "/auth";
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = data ? { "Content-Type": "application/json" } : {};

  // Add Authorization header for all requests except auth endpoints
  const isAuthEndpoint = url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/reset-password");

  if (!isAuthEndpoint) {
    const token = getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  // Handle 401 errors - always logout and redirect
  if (res.status === 401) {
    handleTokenExpiry();
    const errorText = await res.text().catch(() => "Unauthorized Access");
    if (errorText.includes("Token expired")) {
      throw new Error("Session expired. Please login again.");
    }
    throw new Error("Unauthorized Access. Please login again.");
  }

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
    async ({ queryKey }) => {
      const headers: Record<string, string> = {};

      // Add Authorization header
      const token = getAuthToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(queryKey.join("/") as string, {
        credentials: "include",
        headers,
      });

      // Handle 401 errors - always logout and redirect
      if (res.status === 401) {
        handleTokenExpiry();
        const errorText = await res.text().catch(() => "Unauthorized Access");

        if (unauthorizedBehavior === "returnNull") {
          return null;
        }

        if (errorText.includes("Token expired")) {
          throw new Error("Session expired. Please login again.");
        }
        throw new Error("Unauthorized Access. Please login again.");
      }

      await throwIfResNotOk(res);
      return await res.json();
    };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
