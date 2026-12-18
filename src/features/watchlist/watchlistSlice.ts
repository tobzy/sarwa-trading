import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { WatchlistState } from './types';

const initialState: WatchlistState = {
  symbols: [],
  isLoaded: false,
};

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState,
  reducers: {
    watchlistLoaded: (state, action: PayloadAction<string[]>) => {
      // Keeps any stock that was starred before loading finished.
      state.symbols = [...new Set([...action.payload, ...state.symbols])];
      state.isLoaded = true;
    },
    watchlistToggled: (state, action: PayloadAction<string>) => {
      const symbol = action.payload;
      if (state.symbols.includes(symbol)) {
        state.symbols = state.symbols.filter((savedSymbol) => savedSymbol !== symbol);
      } else {
        state.symbols.push(symbol);
      }
    },
  },
});

export const { watchlistLoaded, watchlistToggled } = watchlistSlice.actions;
export const watchlistReducer = watchlistSlice.reducer;
