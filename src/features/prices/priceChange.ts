import type { StockQuote } from '@/services/types';
import { colorTokens } from '@/theme/tokens';
import { formatPercent, formatPrice } from '@/utils/format';

import type { MarketSummary, PriceChange } from './types';

/** The change since the previous day's close. No change counts as up. */
export const getPriceChange = ({
  price,
  previousClose,
}: Pick<StockQuote, 'price' | 'previousClose'>): PriceChange => {
  const amount = price - previousClose;
  return {
    amount,
    percent: (amount / previousClose) * 100,
    direction: amount >= 0 ? 'up' : 'down',
  };
};

export const getChangeColor = ({ direction }: PriceChange): string => {
  return direction === 'up' ? colorTokens.priceUp : colorTokens.priceDown;
};

export const getMarketSummary = (stocks: StockQuote[]): MarketSummary => {
  const upCount = stocks.filter((stock) => getPriceChange(stock).direction === 'up').length;
  return { upCount, downCount: stocks.length - upCount };
};

/** For screen readers, which can't see the arrow: "up 0.63%". */
export const describeChange = ({ direction, percent }: PriceChange): string => {
  return `${direction} ${formatPercent(percent)}`;
};

/** One sentence for screen readers, such as "Apple, $248.74, up 0.63% today". */
export const describeStock = (stock: StockQuote): string => {
  const change = describeChange(getPriceChange(stock));
  return `${stock.name}, ${formatPrice(stock.price)}, ${change} today`;
};
