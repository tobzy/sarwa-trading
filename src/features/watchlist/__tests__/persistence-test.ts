import AsyncStorage from '@react-native-async-storage/async-storage';

import { createStore } from '@/store/store';

import { loadWatchlist } from '../persistence';
import { watchlistLoaded, watchlistToggled } from '../watchlistSlice';

/** Lets the save that runs after an action finish. */
const waitForSave = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A new store that reads from storage, as when the app is opened. */
const openApp = async () => {
  const store = createStore();
  store.dispatch(watchlistLoaded(await loadWatchlist()));
  return store;
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('watchlist persistence', () => {
  it('remembers the watchlist after a restart', async () => {
    const store = await openApp();
    store.dispatch(watchlistToggled('AAPL'));
    store.dispatch(watchlistToggled('TSLA'));
    store.dispatch(watchlistToggled('AAPL'));
    await waitForSave();

    const reopenedStore = await openApp();

    expect(reopenedStore.getState().watchlist.symbols).toEqual(['TSLA']);
  });

  it('does not lose the saved list when a stock is starred before it loads', async () => {
    await AsyncStorage.setItem('watchlist', '["AAPL"]');
    const store = createStore();

    store.dispatch(watchlistToggled('TSLA'));
    await waitForSave();
    expect(await loadWatchlist()).toEqual(['AAPL']);

    store.dispatch(watchlistLoaded(await loadWatchlist()));
    await waitForSave();
    expect(await loadWatchlist()).toEqual(['AAPL', 'TSLA']);
  });

  it('does not treat a failed read as an empty list', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('Storage is busy'));

    await expect(loadWatchlist()).rejects.toThrow('Storage is busy');
  });

  it('starts empty when the saved data is damaged', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    await AsyncStorage.setItem('watchlist', 'not json');
    expect(await loadWatchlist()).toEqual([]);

    await AsyncStorage.setItem('watchlist', '{"symbols":1}');
    expect(await loadWatchlist()).toEqual([]);
  });
});
