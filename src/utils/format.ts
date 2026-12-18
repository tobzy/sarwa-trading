import type { HistoryRange } from '@/services/types';

const priceFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Shown instead of a figure that is missing, so the user never sees "NaN" or "undefined". */
export const MISSING_VALUE = '–';

/** 1234.5 becomes $1,234.50 */
export const formatPrice = (price: number | undefined): string => {
  return Number.isFinite(price) ? priceFormatter.format(Number(price)) : MISSING_VALUE;
};

/** -0.534 becomes 0.53%. The direction is shown separately, with an arrow and a color. */
export const formatPercent = (percent: number): string => {
  return Number.isFinite(percent) ? `${Math.abs(percent).toFixed(2)}%` : MISSING_VALUE;
};

/** 999.95M and above rounds to 1000.0M, so it moves up to 1.0B instead. */
const ROUNDS_UP_TO_NEXT_UNIT = 0.99995;

const LARGE_UNITS = [
  { size: 1e12, suffix: 'T' },
  { size: 1e9, suffix: 'B' },
  { size: 1e6, suffix: 'M' },
  { size: 1e3, suffix: 'K' },
];

/** 18400000 becomes 18.4M. Not every phone supports the compact format built into JavaScript. */
export const formatCompactNumber = (value: number | undefined, prefix = ''): string => {
  if (value === undefined || !Number.isFinite(value)) return MISSING_VALUE;

  const unit = LARGE_UNITS.find(({ size }) => value >= size * ROUNDS_UP_TO_NEXT_UNIT);
  return unit
    ? `${prefix}${(value / unit.size).toFixed(1)}${unit.suffix}`
    : `${prefix}${Math.round(value)}`;
};

/** 28.361 becomes 28.4 */
export const formatRatio = (ratio: number | undefined): string => {
  return ratio !== undefined && Number.isFinite(ratio) ? ratio.toFixed(1) : MISSING_VALUE;
};

export const formatText = (text: string | undefined): string => text || MISSING_VALUE;

const timeFormatters: Record<HistoryRange, Intl.DateTimeFormat> = {
  '1D': new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }),
  '1W': new Intl.DateTimeFormat('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
  '1M': new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }),
  '1Y': new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
};

/** Longer ranges need the date more than the time: 10:40 for 1D, 18 Dec 2025 for 1Y. */
export const formatChartTime = (timestamp: number, range: HistoryRange): string => {
  return timeFormatters[range].format(timestamp);
};

/** The start of the chart. The 1D chart always starts 24 hours ago. */
export const formatChartStart = (timestamp: number, range: HistoryRange): string => {
  const time = formatChartTime(timestamp, range);
  return range === '1D' ? `Yesterday, ${time}` : time;
};
