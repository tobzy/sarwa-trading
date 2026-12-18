import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '@/store/types';

import { getMarketSummary } from './priceChange';
import { findStock, stocksAdapter } from './pricesSlice';

const { selectAll, selectIds, selectEntities, selectTotal } = stocksAdapter.getSelectors(
  (state: RootState) => state.prices.stocks,
);

export const selectStockSymbols = selectIds;
export const selectStockEntities = selectEntities;

export const selectStockBySymbol = (state: RootState, symbol: string) => {
  return findStock(selectEntities(state), symbol);
};

/** False until the first snapshot arrives. */
export const selectHasPrices = (state: RootState) => selectTotal(state) > 0;

export const selectConnectionStatus = (state: RootState) => state.prices.connectionStatus;

/** How many stocks are up and down today. */
export const selectMarketSummary = createSelector([selectAll], getMarketSummary);
