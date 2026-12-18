import { createStock } from '@/testUtils/createStock';

import { describeChange, getMarketSummary, getPriceChange } from '../priceChange';

describe('getPriceChange', () => {
  it('measures a rise from the previous close', () => {
    expect(getPriceChange({ price: 250, previousClose: 200 })).toEqual({
      amount: 50,
      percent: 25,
      direction: 'up',
    });
  });

  it('measures a fall from the previous close', () => {
    expect(getPriceChange({ price: 150, previousClose: 200 })).toEqual({
      amount: -50,
      percent: -25,
      direction: 'down',
    });
  });

  it('counts no change as up', () => {
    expect(getPriceChange({ price: 200, previousClose: 200 }).direction).toBe('up');
  });
});

describe('getMarketSummary', () => {
  it('counts the stocks that are up and down', () => {
    const stocks = [
      createStock({ symbol: 'AAPL', price: 250, previousClose: 200 }),
      createStock({ symbol: 'MSFT', price: 210, previousClose: 200 }),
      createStock({ symbol: 'TSLA', price: 150, previousClose: 200 }),
    ];

    expect(getMarketSummary(stocks)).toEqual({ upCount: 2, downCount: 1 });
  });

  it('counts nothing when there are no stocks', () => {
    expect(getMarketSummary([])).toEqual({ upCount: 0, downCount: 0 });
  });
});

describe('describeChange', () => {
  it('says the direction in words, for screen readers', () => {
    expect(describeChange(getPriceChange({ price: 150, previousClose: 200 }))).toBe('down 25.00%');
  });
});
