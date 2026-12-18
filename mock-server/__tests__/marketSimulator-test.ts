import { HISTORY_RANGES } from '@/services/constants';

import { createMarketSimulator } from '../marketSimulator';
import type { MarketSimulator, StockSeed } from '../types';

const STARTED_AT = Date.UTC(2026, 11, 18);
const SECOND = 1000;
const FIVE_MINUTES = 5 * 60 * SECOND;
const DAY = 24 * 60 * 60 * SECOND;

const APPLE: StockSeed = {
  symbol: 'AAPL',
  name: 'Apple',
  startingPrice: 100,
  dailyVolatility: 0.02,
  exchange: 'NASDAQ',
  sector: 'Technology',
  description: 'Makes the iPhone.',
  averageVolume: 50_000_000,
  sharesOutstanding: 15_000_000_000,
  earningsPerShare: 7.5,
};

/** Moves by far less than a cent on each tick, so its rounded price never changes. */
const QUIET_STOCK: StockSeed = { ...APPLE, symbol: 'QUIET', dailyVolatility: 0.0001 };

/** A year of prices for all 12 real stocks is slow to build under Jest, so tests use one or two. */
const startMarket = (startedAt = STARTED_AT, seeds = [APPLE]) => {
  return createMarketSimulator(startedAt, seeds);
};

/** The simulator rolls a number for each stock. This low one gives every stock a move. */
const makeEveryStockMove = () => jest.spyOn(Math, 'random').mockReturnValue(0.3);
/** This high one makes every stock sit the tick out. */
const makeNoStockMove = () => jest.spyOn(Math, 'random').mockReturnValue(0.9);

const getApple = (market: MarketSimulator) => {
  return market.getQuotes().find(({ symbol }) => symbol === 'AAPL');
};

/** The last point of Apple's chart, for every range. */
const getLastPoints = (market: MarketSimulator, now: number) => {
  return HISTORY_RANGES.map((range) => {
    const points = market.getHistory('AAPL', range, now)?.points ?? [];
    return points[points.length - 1];
  });
};

const getYearOfPrices = (market: MarketSimulator, now: number) => {
  return market.getHistory('AAPL', '1Y', now)?.points.map(({ price }) => price);
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('createMarketSimulator', () => {
  it('gives details whose past prices match the start of each chart', () => {
    const market = startMarket();
    const now = STARTED_AT + FIVE_MINUTES * 3;
    market.tick(now);

    const getFirstPrice = (range: '1W' | '1M' | '1Y') =>
      market.getHistory('AAPL', range, now)?.points[0].price;

    expect(market.getDetails('AAPL')?.pastPrices).toEqual({
      week: getFirstPrice('1W'),
      month: getFirstPrice('1M'),
      year: getFirstPrice('1Y'),
    });
  });

  it('has no details or history for an unknown symbol', () => {
    const market = startMarket();

    expect(market.getDetails('NOPE')).toBeUndefined();
    expect(market.getHistory('NOPE', '1D', STARTED_AT)).toBeUndefined();
  });

  it('measures the change for the day from the start of the 1 day chart', () => {
    const market = startMarket();
    const dayChart = market.getHistory('AAPL', '1D', STARTED_AT);

    expect(getApple(market)?.previousClose).toBe(dayChart?.points[0].price);
  });

  it('draws the same prices every time the server starts', () => {
    const startedLater = STARTED_AT + DAY;

    expect(getYearOfPrices(startMarket(startedLater), startedLater)).toEqual(
      getYearOfPrices(startMarket(), STARTED_AT),
    );
  });

  it('ends every chart on the live price', () => {
    makeEveryStockMove();
    const market = startMarket();
    const now = STARTED_AT + SECOND;
    market.tick(now);

    const livePoint = { timestamp: now, price: getApple(market)?.price };
    expect(livePoint.price).not.toBe(APPLE.startingPrice);
    expect(getLastPoints(market, now)).toEqual([livePoint, livePoint, livePoint, livePoint]);
  });

  it('also ends on the live price at the moment a price is recorded', () => {
    makeEveryStockMove();
    const market = startMarket();
    const now = STARTED_AT + FIVE_MINUTES;
    market.tick(now);

    const livePoint = { timestamp: now, price: getApple(market)?.price };
    expect(livePoint.price).not.toBe(APPLE.startingPrice);
    expect(getLastPoints(market, now)).toEqual([livePoint, livePoint, livePoint, livePoint]);
  });

  it('sends only the stocks whose price changed', () => {
    makeEveryStockMove();
    const market = startMarket(STARTED_AT, [APPLE, QUIET_STOCK]);

    const updates = market.tick(STARTED_AT + SECOND);

    expect(updates).toEqual([{ symbol: 'AAPL', price: getApple(market)?.price }]);
    expect(updates[0].price).not.toBe(APPLE.startingPrice);
  });

  it('sends nothing when no price moved', () => {
    makeNoStockMove();
    const market = startMarket();

    expect(market.tick(STARTED_AT + SECOND)).toEqual([]);
  });
});
