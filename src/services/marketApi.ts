import { getMarketApiUrl } from './serverUrl';
import type { HistoryRange, PriceHistory, PricePoint, StockDetails } from './types';

/** Without a limit, a request on a dead connection can hang for a minute or more. */
const REQUEST_TIMEOUT = 10_000;
const MAX_RETRIES = 2;

/** The server answered, but with an error. */
export class MarketApiRequestError extends Error {
  constructor(readonly status: number) {
    super(`The market API answered with status ${status}`);
    this.name = 'MarketApiRequestError';
  }
}

export class MarketApiTimeoutError extends Error {
  constructor() {
    super('The market API took too long to answer');
    this.name = 'MarketApiTimeoutError';
  }
}

/**
 * Retries a lost connection or a server fault. A refused request, such as an unknown symbol, will be
 * refused again, and after a timeout the user has already waited long enough.
 */
export const shouldRetryRequest = (failureCount: number, error: Error): boolean => {
  if (error instanceof MarketApiTimeoutError) return false;
  if (error instanceof MarketApiRequestError && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
};

/** Cancels the request when it takes too long, or when the screen no longer needs it. */
const getJson = async (path: string, screenSignal?: AbortSignal): Promise<unknown> => {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  let hasTimedOut = false;
  const timeout = setTimeout(() => {
    hasTimedOut = true;
    cancel();
  }, REQUEST_TIMEOUT);
  screenSignal?.addEventListener('abort', cancel);

  try {
    const response = await fetch(`${getMarketApiUrl()}${path}`, { signal: controller.signal });
    if (!response.ok) throw new MarketApiRequestError(response.status);
    return await response.json();
  } catch (error) {
    throw hasTimedOut ? new MarketApiTimeoutError() : error;
  } finally {
    clearTimeout(timeout);
    screenSignal?.removeEventListener('abort', cancel);
  }
};

const isPricePoint = (point: Partial<PricePoint> | null): boolean => {
  return Number.isFinite(point?.timestamp) && Number.isFinite(point?.price);
};

const isPriceHistory = (value: unknown): value is PriceHistory => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'points' in value &&
    Array.isArray(value.points) &&
    value.points.every(isPricePoint)
  );
};

const isStockDetails = (value: unknown): value is StockDetails => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'pastPrices' in value &&
    typeof value.pastPrices === 'object' &&
    value.pastPrices !== null
  );
};

export const fetchPriceHistory = async (
  symbol: string,
  range: HistoryRange,
  signal?: AbortSignal,
): Promise<PriceHistory> => {
  const path = `/history?symbol=${encodeURIComponent(symbol)}&range=${range}`;
  const history = await getJson(path, signal);
  if (!isPriceHistory(history)) throw new Error('The market API sent an unexpected response');
  return history;
};

export const fetchStockDetails = async (
  symbol: string,
  signal?: AbortSignal,
): Promise<StockDetails> => {
  const details = await getJson(`/details?symbol=${encodeURIComponent(symbol)}`, signal);
  if (!isStockDetails(details)) throw new Error('The market API sent an unexpected response');
  return details;
};
