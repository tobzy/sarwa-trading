import { createStore } from '@/store/store';
import { createStock } from '@/testUtils/createStock';

import { snapshotReceived } from '../pricesSlice';
import { selectStockBySymbol } from '../selectors';

const apple = createStock({ symbol: 'AAPL' });

const getStateWithApple = () => {
  const store = createStore();
  store.dispatch(snapshotReceived([apple]));
  return store.getState();
};

describe('selectStockBySymbol', () => {
  it('finds a stock by its symbol', () => {
    expect(selectStockBySymbol(getStateWithApple(), 'AAPL')).toEqual(apple);
  });

  it('finds nothing for a symbol the server never sent', () => {
    expect(selectStockBySymbol(getStateWithApple(), 'NOPE')).toBeUndefined();
  });

  // The symbol comes from the address of the page, so it can be any text.
  it.each(['constructor', 'toString', '__proto__'])(
    'finds nothing for "%s", a word every object knows',
    (symbol) => {
      expect(selectStockBySymbol(getStateWithApple(), symbol)).toBeUndefined();
    },
  );
});
