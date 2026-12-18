import { createSelector } from '@reduxjs/toolkit';

import { getMarketSummary } from '@/features/prices/priceChange';
import { findStock } from '@/features/prices/pricesSlice';
import { selectStockEntities } from '@/features/prices/selectors';
import type { RootState } from '@/store/types';

export const selectWatchlistSymbols = (state: RootState) => state.watchlist.symbols;

export const selectIsWatchlistLoaded = (state: RootState) => state.watchlist.isLoaded;

export const selectIsOnWatchlist = (state: RootState, symbol: string) => {
  return state.watchlist.symbols.includes(symbol);
};

/** How many stocks on the watchlist are up and down today. */
export const selectWatchlistSummary = createSelector(
  [selectWatchlistSymbols, selectStockEntities],
  (symbols, stocks) => {
    const watchedStocks = symbols.map((symbol) => findStock(stocks, symbol));
    return getMarketSummary(watchedStocks.filter((stock) => stock !== undefined));
  },
);
