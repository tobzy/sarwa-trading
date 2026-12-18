import type { PropsWithChildren } from 'react';

import type { HistoryRange, PricePoint } from '@/services/types';

export interface PriceBounds {
  low: number;
  high: number;
}

export interface PriceHistoryChartProps {
  /** Oldest first. The last point is shown as "Now". */
  points: PricePoint[];
  /** Decides how dates are written. */
  range: HistoryRange;
  width: number;
}

/** A place on the chart, measured from its top left corner. */
export interface ChartPosition {
  x: number;
  y: number;
}

/** The point the handle was left on. It only counts on the range it was picked on. */
export interface ChartSelection {
  range: HistoryRange;
  index: number;
}

export interface ChartScrubberProps extends PropsWithChildren {
  /** Oldest first. */
  points: PricePoint[];
  /** The prices at the bottom and the top of the chart. */
  bounds: PriceBounds;
  /** Decides how dates are written. */
  range: HistoryRange;
  /** The full width of the chart. */
  width: number;
}

export interface ChartTooltipProps {
  price: string;
  time: string;
}

export interface PriceHistoryPanelProps {
  symbol: string;
}

export interface RangeTabsProps {
  selectedRange: HistoryRange;
  onSelectRange: (range: HistoryRange) => void;
}

export type ChartRevealProps = PropsWithChildren;
