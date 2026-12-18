import type { PricePoint } from '@/services/types';

import type { PriceBounds } from './types';

/** Space above and below the line, as a share of its height. */
const PADDING_SHARE = 0.1;

/** Moves the end of the line to the live price, so it always matches the price in the header. */
export const withLivePrice = (points: PricePoint[], livePrice: number): PricePoint[] => {
  return points.map((point, index) =>
    index === points.length - 1 ? { ...point, price: livePrice } : point,
  );
};

/** The lowest and highest prices the chart shows, with some space so the line isn't cut off. */
export const getPriceBounds = (points: PricePoint[]): PriceBounds => {
  const prices = points.map(({ price }) => price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  // A flat line has no height of its own, so it gets 1% of the price.
  const padding = (high - low) * PADDING_SHARE || high * 0.01;
  return { low: low - padding, high: high + padding };
};
