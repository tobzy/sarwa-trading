import type {
  HistoryRange,
  PriceHistory,
  PriceUpdate,
  StockDetails,
  StockQuote,
} from '@/services/types';

export interface RangeConfig {
  /** How far back the range goes, in milliseconds. */
  duration: number;
  /** The gap between its points, in milliseconds. */
  interval: number;
}

export interface StockSeed {
  symbol: string;
  name: string;
  startingPrice: number;
  /** Typical daily move, for example 0.015 for 1.5%. */
  dailyVolatility: number;
  exchange: string;
  sector: string;
  description: string;
  averageVolume: number;
  sharesOutstanding: number;
  earningsPerShare: number;
}

export interface PriceExtremes {
  low: number;
  high: number;
}

export interface SimulatedStock {
  seed: StockSeed;
  price: number;
  previousClose: number;
  /** Shares traded in the last 24 hours. */
  volume: number;
  /** One price per recording interval, oldest first. */
  recordedPrices: number[];
}

export type RandomSource = () => number;

export interface MarketSimulator {
  getQuotes: () => StockQuote[];
  /** Moves the market forward and returns only the prices that changed. */
  tick: (now: number) => PriceUpdate[];
  /** Returns undefined when the symbol is unknown. */
  getHistory: (symbol: string, range: HistoryRange, now: number) => PriceHistory | undefined;
  /** Returns undefined when the symbol is unknown. */
  getDetails: (symbol: string) => StockDetails | undefined;
}
