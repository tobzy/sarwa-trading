import type { HISTORY_RANGES } from './constants';

// The app and the mock server both import these, so a change on one side shows up on the other.

export type HistoryRange = (typeof HISTORY_RANGES)[number];

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  /** Hourly prices over the last 24 hours, oldest first. Used for the mini charts. */
  recentPrices: number[];
  /** Lowest and highest prices over the last 24 hours and the last year. */
  dayLow: number;
  dayHigh: number;
  yearLow: number;
  yearHigh: number;
  /** Address of the company's logo. Missing when there is none, and the app shows a letter. */
  logoUrl?: string;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
}

/** Sent once to each client when it connects, so it has every stock before the first update. */
export interface SnapshotMessage {
  type: 'snapshot';
  timestamp: number;
  stocks: StockQuote[];
}

/** Sent every second with only the stocks whose price changed. */
export interface PriceUpdateMessage {
  type: 'priceUpdate';
  timestamp: number;
  updates: PriceUpdate[];
}

export type PriceFeedMessage = SnapshotMessage | PriceUpdateMessage;

export interface PricePoint {
  timestamp: number;
  price: number;
}

/** Response body of GET /history?symbol=&range= */
export interface PriceHistory {
  symbol: string;
  range: HistoryRange;
  /** Oldest first. The last point is the live price at the time of the request. */
  points: PricePoint[];
}

export interface PastPrices {
  week: number;
  month: number;
  year: number;
}

/** Response body of GET /details?symbol= */
export interface StockDetails {
  symbol: string;
  exchange: string;
  sector: string;
  description: string;
  /** Shares traded in the last 24 hours. */
  volume: number;
  averageVolume: number;
  /** The app multiplies this by the live price to get the market cap. */
  sharesOutstanding: number;
  earningsPerShare: number;
  /** Prices a week, a month and a year ago. The same as the first point of each chart. */
  pastPrices: PastPrices;
}

/** Response body when a request fails. */
export interface MarketApiError {
  error: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting';

export interface PriceFeedListener {
  onMessage: (message: PriceFeedMessage) => void;
  onStatusChange: (status: ConnectionStatus) => void;
}

export interface PriceFeed {
  /** Opens the connection and keeps it open, reconnecting whenever it drops. */
  connect: () => void;
  /** Closes the connection and stops reconnecting. */
  disconnect: () => void;
  /** Returns a function that removes the listener. */
  subscribe: (listener: PriceFeedListener) => () => void;
}
