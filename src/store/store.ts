import { configureStore } from '@reduxjs/toolkit';

import { pricesReducer } from '@/features/prices/pricesSlice';
import { createWatchlistSaver } from '@/features/watchlist/persistence';
import { watchlistReducer } from '@/features/watchlist/watchlistSlice';

export const createStore = () => {
  return configureStore({
    reducer: {
      prices: pricesReducer,
      watchlist: watchlistReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(createWatchlistSaver()),
  });
};

export const store = createStore();
