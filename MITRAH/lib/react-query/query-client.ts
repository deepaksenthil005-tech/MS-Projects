import { QueryClient } from "@tanstack/react-query";

interface ErrorWithStatus {
  response?: { status?: number };
  statusCode?: number;
}

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Cache data for 5 minutes before considering it stale
        staleTime: 5 * 60 * 1000,
        // Keep inactive cache data in memory for 10 minutes
        gcTime: 10 * 60 * 1000,
        // Do not aggressively refetch on browser tab switch
        refetchOnWindowFocus: false,
        // Retry failed queries once, but do not retry client auth/not-found errors
        retry: (failureCount, error: unknown) => {
          if (failureCount >= 2) return false;
          const err = error as ErrorWithStatus | undefined;
          const status = err?.response?.status || err?.statusCode;
          if (status === 401 || status === 403 || status === 404) {
            return false;
          }
          return true;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

export async function clearAllApiCaches(
  client: QueryClient = getQueryClient(),
): Promise<void> {
  client.clear();
  await client.cancelQueries().catch(() => {});
  client.removeQueries();
  client.clear();
  if (client === browserQueryClient) {
    browserQueryClient = undefined;
  }
}
