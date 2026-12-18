import { useEffect } from 'react';
import { AppState } from 'react-native';

import { createPriceFeed } from '@/services/priceFeed';
import { getPriceFeedUrl } from '@/services/serverUrl';
import { useAppDispatch } from '@/store/hooks';

import { connectionStatusChanged, pricesUpdated, snapshotReceived } from './pricesSlice';

/**
 * Keeps the store up to date with live prices. Call it once, at the root of the app.
 *
 * The connection closes while the app is in the background, which saves battery. Coming back opens a
 * new one at once, instead of waiting to notice that the old one has died.
 */
export const usePriceFeed = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const priceFeed = createPriceFeed(getPriceFeedUrl());

    const unsubscribe = priceFeed.subscribe({
      onMessage: (message) => {
        if (message.type === 'snapshot') {
          dispatch(snapshotReceived(message.stocks));
        } else {
          dispatch(pricesUpdated(message.updates));
        }
      },
      onStatusChange: (status) => dispatch(connectionStatusChanged(status)),
    });
    priceFeed.connect();

    const appStateSubscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') priceFeed.connect();
      if (appState === 'background') priceFeed.disconnect();
    });

    return () => {
      appStateSubscription.remove();
      unsubscribe();
      priceFeed.disconnect();
    };
  }, [dispatch]);
};
