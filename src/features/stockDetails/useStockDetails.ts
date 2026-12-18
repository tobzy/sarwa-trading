import { useQuery } from '@tanstack/react-query';

import { fetchStockDetails } from '@/services/marketApi';
import { DATA_LIFETIME } from '@/store/queryClient';

/** Several sections use this. TanStack Query sends one request and shares the result. */
export const useStockDetails = (symbol: string) => {
  return useQuery({
    queryKey: ['stockDetails', symbol],
    queryFn: ({ signal }) => fetchStockDetails(symbol, signal),
    // The same as the chart, so the returns and the chart start from the same prices.
    refetchInterval: DATA_LIFETIME,
  });
};
