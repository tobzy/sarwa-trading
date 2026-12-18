import { createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ConnectionStatus, PriceUpdate, StockQuote } from '@/services/types';

import type { PricesState } from './types';

/** Stores stocks by symbol, so one price can change without touching the other stocks. */
export const stocksAdapter = createEntityAdapter<StockQuote, string>({
  selectId: (stock) => stock.symbol,
});

/**
 * Use this to look a stock up by a symbol that came from outside the app: a link, storage or the
 * server. A plain `stocks[symbol]` also answers to words every object knows, such as "constructor".
 */
export const findStock = (
  stocks: Record<string, StockQuote>,
  symbol: string,
): StockQuote | undefined => {
  return Object.hasOwn(stocks, symbol) ? stocks[symbol] : undefined;
};

const initialState: PricesState = {
  stocks: stocksAdapter.getInitialState(),
  connectionStatus: 'connecting',
};

const pricesSlice = createSlice({
  name: 'prices',
  initialState,
  reducers: {
    snapshotReceived: (state, action: PayloadAction<StockQuote[]>) => {
      stocksAdapter.setAll(state.stocks, action.payload);
    },
    pricesUpdated: (state, action: PayloadAction<PriceUpdate[]>) => {
      for (const { symbol, price } of action.payload) {
        const stock = findStock(state.stocks.entities, symbol);
        if (!stock) continue;

        stock.price = price;
        stock.dayLow = Math.min(stock.dayLow, price);
        stock.dayHigh = Math.max(stock.dayHigh, price);
        stock.yearLow = Math.min(stock.yearLow, price);
        stock.yearHigh = Math.max(stock.yearHigh, price);
      }
    },
    connectionStatusChanged: (state, action: PayloadAction<ConnectionStatus>) => {
      state.connectionStatus = action.payload;
    },
  },
});

export const { snapshotReceived, pricesUpdated, connectionStatusChanged } = pricesSlice.actions;
export const pricesReducer = pricesSlice.reducer;
