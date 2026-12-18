import type { PropsWithChildren } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

export interface ScreenMessageProps {
  title: string;
  description?: string;
}

/** Children sit in a row below the title. */
export type ScreenHeaderProps = PropsWithChildren<{
  title: string;
}>;

export interface StockIconProps {
  name: string;
  /** Shown over the first letter of the name once it has loaded. */
  logoUrl?: string;
  size?: number;
  /** For use on the green header. */
  isOnBrand?: boolean;
}

export interface ChangeArrowProps {
  direction: 'up' | 'down';
  color: string;
  size: number;
}

export interface ChangeLabelProps {
  direction: 'up' | 'down';
  /** Used for the arrow and the text. */
  color: string;
  /** The figure beside the arrow, such as "0.63%". */
  text: string;
  /** The size and weight of the text. */
  textStyle: StyleProp<TextStyle>;
  arrowSize?: number;
  /** Set it to have screen readers read the label as one item. Leave it out inside a labelled row. */
  accessibilityLabel?: string;
}

export interface StarIconProps {
  size: number;
  color: string;
  isFilled: boolean;
}

export interface MiniChartProps {
  /** Oldest first. */
  values: number[];
  color: string;
  width?: number;
  height?: number;
}

export type ScreenSheetProps = PropsWithChildren<{
  /** White by default. Use the screen background when the content has its own cards. */
  backgroundColor?: string;
}>;

export type SlideInProps = PropsWithChildren<{
  /** How far below its place the content starts. */
  distance: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}>;
