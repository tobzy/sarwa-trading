import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { Provider } from 'react-redux';

import { createPriceFeed } from '@/services/priceFeed';
import type { PriceFeedListener } from '@/services/types';
import { createStore } from '@/store/store';
import { createStock } from '@/testUtils/createStock';

import { usePriceFeed } from '../usePriceFeed';

jest.mock('@/services/priceFeed');
jest.mock('@/services/serverUrl', () => ({ getPriceFeedUrl: () => 'ws://server' }));

/** Runs the hook with a real store and a fake connection. */
const startPriceFeed = async () => {
  const store = createStore();
  const unsubscribe = jest.fn();
  const subscribe = jest.fn((_listener: PriceFeedListener) => unsubscribe);
  const priceFeed = { connect: jest.fn(), disconnect: jest.fn(), subscribe };
  jest.mocked(createPriceFeed).mockReturnValue(priceFeed);

  const appStateListener = jest.fn<void, [AppStateStatus]>();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    appStateListener.mockImplementation(listener);
    return { remove: jest.fn() };
  });

  const { unmount } = await renderHook(() => usePriceFeed(), {
    wrapper: ({ children }: PropsWithChildren) => <Provider store={store}>{children}</Provider>,
  });

  return {
    store,
    priceFeed,
    unsubscribe,
    unmount,
    changeAppState: appStateListener,
    listener: subscribe.mock.calls[0][0],
  };
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('usePriceFeed', () => {
  it('puts live messages and the connection status in the store', async () => {
    const { store, listener } = await startPriceFeed();

    await act(async () => {
      listener.onStatusChange('connected');
      listener.onMessage({ type: 'snapshot', timestamp: 1, stocks: [createStock({ price: 250 })] });
    });
    expect(store.getState().prices.connectionStatus).toBe('connected');
    expect(store.getState().prices.stocks.entities.AAPL.price).toBe(250);

    await act(async () => {
      listener.onMessage({
        type: 'priceUpdate',
        timestamp: 2,
        updates: [{ symbol: 'AAPL', price: 251 }],
      });
    });
    expect(store.getState().prices.stocks.entities.AAPL.price).toBe(251);
  });

  it('disconnects in the background and connects again on return', async () => {
    const { priceFeed, changeAppState } = await startPriceFeed();
    expect(priceFeed.connect).toHaveBeenCalledTimes(1);

    changeAppState('inactive');
    expect(priceFeed.disconnect).not.toHaveBeenCalled();

    changeAppState('background');
    expect(priceFeed.disconnect).toHaveBeenCalledTimes(1);

    changeAppState('active');
    expect(priceFeed.connect).toHaveBeenCalledTimes(2);
  });

  it('stops listening and disconnects when the app closes', async () => {
    const { priceFeed, unsubscribe, unmount } = await startPriceFeed();

    await unmount();

    expect(unsubscribe).toHaveBeenCalled();
    expect(priceFeed.disconnect).toHaveBeenCalled();
  });
});
