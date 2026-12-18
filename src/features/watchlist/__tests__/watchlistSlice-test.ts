import { watchlistLoaded, watchlistReducer, watchlistToggled } from '../watchlistSlice';

const emptyState = watchlistReducer(undefined, { type: 'init' });

describe('watchlistSlice', () => {
  it('adds a stock, then removes it when toggled again', () => {
    const added = watchlistReducer(emptyState, watchlistToggled('AAPL'));
    expect(added.symbols).toEqual(['AAPL']);

    const removed = watchlistReducer(added, watchlistToggled('AAPL'));
    expect(removed.symbols).toEqual([]);
  });

  it('keeps stocks in the order they were starred', () => {
    const state = ['TSLA', 'AAPL', 'NVDA'].reduce(
      (currentState, symbol) => watchlistReducer(currentState, watchlistToggled(symbol)),
      emptyState,
    );

    expect(state.symbols).toEqual(['TSLA', 'AAPL', 'NVDA']);
  });

  it('keeps a stock starred before the saved watchlist loaded', () => {
    const starredEarly = watchlistReducer(emptyState, watchlistToggled('NVDA'));
    const state = watchlistReducer(starredEarly, watchlistLoaded(['AAPL', 'NVDA']));

    expect(state).toEqual({ symbols: ['AAPL', 'NVDA'], isLoaded: true });
  });
});
