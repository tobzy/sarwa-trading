import type { EntityState } from '@reduxjs/toolkit';
import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import type { ConnectionStatus, StockQuote } from '@/services/types';
import type { RootState } from '@/store/types';

export interface PricesState {
  stocks: EntityState<StockQuote, string>;
  connectionStatus: ConnectionStatus;
}

export type PriceDirection = 'up' | 'down';

export interface PriceChange {
  amount: number;
  percent: number;
  direction: PriceDirection;
}

export interface MarketSummary {
  upCount: number;
  downCount: number;
}

export interface MarketSummaryLabelProps {
  /** Chooses which stocks to count. */
  selectSummary: (state: RootState) => MarketSummary;
}

/** Answers a yes or no question about one stock, from the store. */
export type StockCheck = (state: RootState, symbol: string) => boolean;

export interface StockListProps {
  /**
   * Decides which rows get a star. The screen passes it in, so this folder doesn't have to import
   * from the watchlist folder, which already imports from this one.
   */
  selectIsOnWatchlist: StockCheck;
}

export interface StockRowProps extends StockListProps {
  symbol: string;
}

export interface StockHeadlineProps {
  symbol: string;
}

export interface CompactStockTitleProps {
  symbol: string;
  /** How far the page has scrolled. */
  scrollOffset: SharedValue<number>;
  /** Where the large headline ends on the page. 0 until it has been measured. */
  headlineBottom: SharedValue<number>;
}

export interface PriceChangeBadgeProps {
  change: PriceChange;
}

export interface FlashingPriceProps {
  price: number;
}

export type OutdatedPricesProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;
