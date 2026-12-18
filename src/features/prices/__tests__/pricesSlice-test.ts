import { createStock } from '@/testUtils/createStock';

import {
  connectionStatusChanged,
  pricesReducer,
  pricesUpdated,
  snapshotReceived,
} from '../pricesSlice';

const apple = createStock({ symbol: 'AAPL', price: 248.5 });
const tesla = createStock({ symbol: 'TSLA', price: 412.6 });

const stateWithStocks = pricesReducer(undefined, snapshotReceived([apple, tesla]));

describe('pricesSlice', () => {
  it('stores every stock from a snapshot, in order', () => {
    expect(stateWithStocks.stocks.ids).toEqual(['AAPL', 'TSLA']);
    expect(stateWithStocks.stocks.entities.AAPL).toEqual(apple);
  });

  it('replaces old prices when a new snapshot arrives after reconnecting', () => {
    const state = pricesReducer(stateWithStocks, snapshotReceived([{ ...apple, price: 250 }]));

    expect(state.stocks.ids).toEqual(['AAPL']);
    expect(state.stocks.entities.AAPL.price).toBe(250);
  });

  it('changes only the stocks in an update, so other rows do not re-render', () => {
    const state = pricesReducer(stateWithStocks, pricesUpdated([{ symbol: 'AAPL', price: 249 }]));

    expect(state.stocks.entities.AAPL).toEqual({ ...apple, price: 249 });
    expect(state.stocks.entities.TSLA).toBe(stateWithStocks.stocks.entities.TSLA);
    expect(state.stocks.ids).toBe(stateWithStocks.stocks.ids);
  });

  it('moves the lows and highs when the price passes them', () => {
    const stock = createStock({
      price: 250,
      dayLow: 240,
      dayHigh: 260,
      yearLow: 200,
      yearHigh: 270,
    });
    const state = pricesReducer(undefined, snapshotReceived([stock]));

    const higher = pricesReducer(state, pricesUpdated([{ symbol: 'AAPL', price: 265 }]));
    expect(higher.stocks.entities.AAPL).toMatchObject({ dayLow: 240, dayHigh: 265, yearHigh: 270 });

    const lower = pricesReducer(higher, pricesUpdated([{ symbol: 'AAPL', price: 190 }]));
    expect(lower.stocks.entities.AAPL).toMatchObject({ dayLow: 190, dayHigh: 265, yearLow: 190 });
  });

  it('ignores an update for a stock it does not know', () => {
    const state = pricesReducer(stateWithStocks, pricesUpdated([{ symbol: 'NOPE', price: 1 }]));

    expect(state).toBe(stateWithStocks);
  });

  it('ignores an update for "constructor", a word every object knows', () => {
    const state = pricesReducer(
      stateWithStocks,
      pricesUpdated([{ symbol: 'constructor', price: 1 }]),
    );

    expect(state).toBe(stateWithStocks);
    expect(Object).not.toHaveProperty('price');
  });

  it('tracks the connection status', () => {
    const state = pricesReducer(stateWithStocks, connectionStatusChanged('reconnecting'));

    expect(state.connectionStatus).toBe('reconnecting');
  });
});
