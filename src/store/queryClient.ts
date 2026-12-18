import { QueryClient } from '@tanstack/react-query';

import { shouldRetryRequest } from '@/services/marketApi';

/** The server records a new price every 5 minutes, so asking more often returns the same data. */
export const DATA_LIFETIME = 5 * 60 * 1000;

/** Caches market data, so going back to a range or a stock shows it at once. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DATA_LIFETIME,
      retry: shouldRetryRequest,
    },
  },
});
