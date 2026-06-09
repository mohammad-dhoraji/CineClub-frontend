import { QueryClient } from "@tanstack/react-query";

import { ApiError, isRetriableError } from "@/lib/api/errors";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        retry: (failureCount, error) => {
          if (failureCount >= 2) {
            return false;
          }

          if (error instanceof ApiError) {
            return isRetriableError(error);
          }

          return false;
        },
        refetchOnWindowFocus: false
      }
    }
  });
}
