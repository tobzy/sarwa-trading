import AsyncStorage from '@react-native-async-storage/async-storage';
import { createListenerMiddleware } from '@reduxjs/toolkit';

import type { AppDispatch, RootState } from '@/store/types';

import { selectIsWatchlistLoaded, selectWatchlistSymbols } from './selectors';
import { watchlistToggled } from './watchlistSlice';

const STORAGE_KEY = 'watchlist';

/**
 * Returns an empty list when nothing is saved yet, or when the saved data is damaged. If storage
 * can't be read at all it throws, because the saved list may still be there.
 */
export const loadWatchlist = async (): Promise<string[]> => {
  const savedValue = await AsyncStorage.getItem(STORAGE_KEY);

  try {
    const symbols: unknown = savedValue === null ? [] : JSON.parse(savedValue);
    return Array.isArray(symbols)
      ? symbols.filter((symbol): symbol is string => typeof symbol === 'string')
      : [];
  } catch (error) {
    console.warn('The saved watchlist is damaged', error);
    return [];
  }
};

const saveWatchlist = async (symbols: string[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
  } catch (error) {
    console.warn('Could not save the watchlist', error);
  }
};

/** Saves the watchlist after every change, so no screen has to remember to do it. */
export const createWatchlistSaver = () => {
  const { middleware, startListening } = createListenerMiddleware();

  startListening.withTypes<RootState, AppDispatch>()({
    actionCreator: watchlistToggled,
    effect: async (_action, { cancelActiveListeners, condition, getState }) => {
      cancelActiveListeners();
      // Saving before the stored list has loaded would overwrite it.
      if (!selectIsWatchlistLoaded(getState())) {
        await condition((_nextAction, state) => selectIsWatchlistLoaded(state));
      }
      await saveWatchlist(selectWatchlistSymbols(getState()));
    },
  });

  return middleware;
};
