import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { getApiUrl } from "./api";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const authToken = localStorage.getItem('authToken');
  const headers: Record<string, string> = data ? { "Content-Type": "application/json" } : {};
  
  if (authToken) {
    headers['X-Auth-Token'] = authToken;
  }

  // Convert /api/* paths to WordPress REST API paths
  const apiUrl = url.startsWith('/api/') 
    ? `${getApiUrl()}${url.replace('/api/', '')}`
    : url;

  const res = await fetch(apiUrl, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const authToken = localStorage.getItem('authToken');
    const headers: Record<string, string> = {};
    
    if (authToken) {
      headers['X-Auth-Token'] = authToken;
    }
    
    // Handle query parameters if queryKey has filter object
    let url = queryKey[0] as string;
    if (queryKey.length > 1 && typeof queryKey[1] === 'object') {
      const filters = queryKey[1] as Record<string, any>;
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') {
          params.append(key, value.toString());
        }
      });
      
      if (params.toString()) {
        url += '?' + params.toString();
      }
    }
    
    // Convert /api/* paths to WordPress REST API paths
    const apiUrl = url.startsWith('/api/') 
      ? `${getApiUrl()}${url.replace('/api/', '')}`
      : url;
    
    const res = await fetch(apiUrl, {
      headers,
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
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
