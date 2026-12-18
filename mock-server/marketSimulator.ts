import type {
  HistoryRange,
  PricePoint,
  PriceUpdate,
  StockDetails,
  StockQuote,
} from '@/services/types';

import { STOCK_SEEDS } from './stockSeeds';
import type {
  MarketSimulator,
  PriceExtremes,
  RandomSource,
  RangeConfig,
  SimulatedStock,
  StockSeed,
} from './types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Every range is read from one series of prices, recorded at this interval. */
const RECORDING_INTERVAL = 5 * MINUTE;
const RECORDINGS_PER_DAY = DAY / RECORDING_INTERVAL;
const RECORDED_DAYS = 365;

/** Gap between the prices sent for the mini charts. */
const RECENT_PRICE_INTERVAL = HOUR;

/** Chance that a stock's price moves on a given tick. */
const TICK_CHANCE = 0.6;
/** Typical size of one live move, as a share of the stock's daily volatility. */
const TICK_SIZE = 0.015;

const RANGE_CONFIG: Record<HistoryRange, RangeConfig> = {
  '1D': { duration: DAY, interval: 10 * MINUTE },
  '1W': { duration: 7 * DAY, interval: 2 * HOUR },
  '1M': { duration: 30 * DAY, interval: 6 * HOUR },
  '1Y': { duration: 365 * DAY, interval: 5 * DAY },
};

const roundToCents = (price: number): number => {
  return Math.round(price * 100) / 100;
};

/** Turns a symbol into a number, so each stock has its own repeatable history. */
const hashSymbol = (symbol: string): number => {
  let hash = 0;
  for (const character of symbol) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0;
  }
  return hash;
};

/** Repeatable random numbers from 0 to 1 (mulberry32). Math.random can't be seeded. */
const createSeededRandom = (seed: number): RandomSource => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

/** A bell curve value around 0 (Box-Muller): small moves are common, large ones are rare. */
const randomNormal = (random: RandomSource): number => {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
};

/** Walks backwards from the starting price, so the history always ends exactly on it. */
const createRecordedPrices = ({ symbol, startingPrice, dailyVolatility }: StockSeed): number[] => {
  const random = createSeededRandom(hashSymbol(symbol));
  const volatilityPerRecording = dailyVolatility / Math.sqrt(RECORDINGS_PER_DAY);
  const pricesNewestFirst = [startingPrice];
  let price = startingPrice;

  for (let index = 0; index < RECORDED_DAYS * RECORDINGS_PER_DAY; index += 1) {
    price /= Math.exp(volatilityPerRecording * randomNormal(random));
    pricesNewestFirst.push(roundToCents(price));
  }

  return pricesNewestFirst.reverse();
};

const createSimulatedStock = (seed: StockSeed): SimulatedStock => {
  const recordedPrices = createRecordedPrices(seed);
  // Between 70% and 130% of the average, and the same every time for each stock.
  const volumeShare = 0.7 + createSeededRandom(hashSymbol(seed.symbol) + 1)() * 0.6;

  return {
    seed,
    price: seed.startingPrice,
    previousClose: recordedPrices[recordedPrices.length - 1 - RECORDINGS_PER_DAY],
    volume: Math.round(seed.averageVolume * volumeShare),
    recordedPrices,
  };
};

const getRecentPrices = ({ recordedPrices }: SimulatedStock): number[] => {
  const recordingsPerPoint = RECENT_PRICE_INTERVAL / RECORDING_INTERVAL;
  return recordedPrices
    .slice(-1 - RECORDINGS_PER_DAY)
    .filter((_price, index) => index % recordingsPerPoint === 0);
};

/** Loops instead of using Math.min(...prices), which fails on a list as long as a year of prices. */
const getPriceExtremes = (prices: number[], currentPrice: number): PriceExtremes => {
  let low = currentPrice;
  let high = currentPrice;
  for (const price of prices) {
    low = Math.min(low, price);
    high = Math.max(high, price);
  }
  return { low, high };
};

const createQuote = (stock: SimulatedStock): StockQuote => {
  const { seed, price, previousClose, recordedPrices } = stock;
  const day = getPriceExtremes(recordedPrices.slice(-1 - RECORDINGS_PER_DAY), price);
  const year = getPriceExtremes(recordedPrices, price);

  return {
    symbol: seed.symbol,
    name: seed.name,
    price,
    previousClose,
    recentPrices: getRecentPrices(stock),
    dayLow: day.low,
    dayHigh: day.high,
    yearLow: year.low,
    yearHigh: year.high,
  };
};

/** The recorded price at the start of a range, which is also the first point of its chart. */
const getStartingPrice = ({ recordedPrices }: SimulatedStock, range: HistoryRange): number => {
  const recordingsAgo = RANGE_CONFIG[range].duration / RECORDING_INTERVAL;
  return recordedPrices[recordedPrices.length - 1 - recordingsAgo];
};

const createDetails = (stock: SimulatedStock): StockDetails => {
  const { symbol, exchange, sector, description } = stock.seed;
  const { averageVolume, sharesOutstanding, earningsPerShare } = stock.seed;

  return {
    symbol,
    exchange,
    sector,
    description,
    volume: stock.volume,
    averageVolume,
    sharesOutstanding,
    earningsPerShare,
    pastPrices: {
      week: getStartingPrice(stock, '1W'),
      month: getStartingPrice(stock, '1M'),
      year: getStartingPrice(stock, '1Y'),
    },
  };
};

/**
 * Simulates a market that never closes. "Previous close" is the price 24 hours before the server
 * started, so a stock's change matches the start of its 1D chart.
 *
 * Tests pass their own `seeds`: one or two stocks whose moves they can predict.
 */
export const createMarketSimulator = (
  startedAt: number,
  seeds: StockSeed[] = STOCK_SEEDS,
): MarketSimulator => {
  const stocks = new Map(seeds.map((seed) => [seed.symbol, createSimulatedStock(seed)]));
  let lastRecordedAt = startedAt;

  const recordPrices = (now: number): void => {
    while (now - lastRecordedAt >= RECORDING_INTERVAL) {
      lastRecordedAt += RECORDING_INTERVAL;
      for (const stock of stocks.values()) {
        stock.recordedPrices.push(stock.price);
        stock.recordedPrices.shift();
      }
    }
  };

  return {
    getQuotes: () => [...stocks.values()].map(createQuote),

    tick: (now) => {
      recordPrices(now);
      const updates: PriceUpdate[] = [];

      for (const stock of stocks.values()) {
        if (Math.random() > TICK_CHANCE) continue;

        const move = stock.seed.dailyVolatility * TICK_SIZE * randomNormal(Math.random);
        const nextPrice = roundToCents(stock.price * Math.exp(move));
        if (nextPrice === stock.price) continue;

        stock.price = nextPrice;
        updates.push({ symbol: stock.seed.symbol, price: nextPrice });
      }

      return updates;
    },

    getHistory: (symbol, range, now) => {
      const stock = stocks.get(symbol);
      if (!stock) return undefined;

      const { duration, interval } = RANGE_CONFIG[range];
      const lastIndex = stock.recordedPrices.length - 1;
      const points: PricePoint[] = [];

      for (let age = duration; age >= 0; age -= interval) {
        points.push({
          timestamp: lastRecordedAt - age,
          price: stock.recordedPrices[lastIndex - age / RECORDING_INTERVAL],
        });
      }

      // The newest recorded price is from before the latest moves, so the live price goes last.
      if (now > lastRecordedAt) {
        points.push({ timestamp: now, price: stock.price });
      } else {
        points[points.length - 1].price = stock.price;
      }

      return { symbol, range, points };
    },

    getDetails: (symbol) => {
      const stock = stocks.get(symbol);
      return stock && createDetails(stock);
    },
  };
};
