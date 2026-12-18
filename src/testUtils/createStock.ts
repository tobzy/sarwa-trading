import type { StockQuote } from '@/services/types';

/** A stock for tests. Pass only the fields the test cares about. */
export const createStock = (fields: Partial<StockQuote> = {}): StockQuote => ({
  symbol: 'AAPL',
  name: 'Apple',
  price: 250,
  previousClose: 200,
  recentPrices: [200, 250],
  dayLow: 195,
  dayHigh: 255,
  yearLow: 150,
  yearHigh: 300,
  ...fields,
});
