import type { PropsWithChildren } from 'react';

export interface StockSectionProps {
  symbol: string;
}

export type DetailSectionProps = PropsWithChildren<{
  title: string;
}>;

export interface FigureRowProps {
  label: string;
  value: string;
}

export interface ReturnTileProps {
  label: string;
  price: number;
  /** Undefined until the details have loaded. */
  pastPrice?: number;
}

export interface PriceRangeBarProps {
  label: string;
  low: number;
  high: number;
  price: number;
  /** Where the price started. The bar is filled from here to the current price. */
  startPrice?: number;
}
