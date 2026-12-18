import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchPriceHistory } from '@/services/marketApi';
import type { HistoryRange } from '@/services/types';
import { DATA_LIFETIME } from '@/store/queryClient';

export const usePriceHistory = (symbol: string, range: HistoryRange) => {
  return useQuery({
    queryKey: ['priceHistory', symbol, range],
    queryFn: ({ signal }) => fetchPriceHistory(symbol, range, signal),
    refetchInterval: DATA_LIFETIME,
    // Keeps the current line on screen while another range loads, instead of a blank chart.
    placeholderData: keepPreviousData,
  });
};
