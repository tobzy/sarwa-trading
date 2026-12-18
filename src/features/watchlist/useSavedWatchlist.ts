import { useEffect } from 'react';

import { useAppDispatch } from '@/store/hooks';

import { loadWatchlist } from './persistence';
import { watchlistLoaded } from './watchlistSlice';

/** Loads the saved watchlist into the store. Call it once, at the root of the app. */
export const useSavedWatchlist = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(watchlistLoaded(await loadWatchlist()));
      } catch (error) {
        // Stays "not loaded", so a new star can't overwrite the list that couldn't be read.
        console.warn('Could not load the watchlist', error);
      }
    };
    void load();
  }, [dispatch]);
};
