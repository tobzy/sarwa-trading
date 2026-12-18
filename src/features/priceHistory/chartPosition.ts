import type { PricePoint } from '@/services/types';

import type { ChartPosition, PriceBounds } from './types';

/** Sizes shared by the chart and the controls drawn over it. */
export const CHART_HEIGHT = 190;
export const DOT_RADIUS = 5;
export const HANDLE_WIDTH = 32;
export const HANDLE_HEIGHT = 24;
/** The strip under the chart that the handle moves along. */
export const HANDLE_ZONE_HEIGHT = 32;
export const TOOLTIP_WIDTH = 112;
export const TOOLTIP_HEIGHT = 44;

/** The closest the handle and the tooltip get to the sides of the chart. */
const EDGE_MARGIN = 4;
/** The space between the dot and the tooltip. */
const TOOLTIP_GAP = 4;

/** The line stops this far from the right edge, so the dot on its last point fits. */
export const LINE_END_INSET = DOT_RADIUS * 2;

const clamp = (value: number, lowest: number, highest: number): number => {
  return Math.min(Math.max(value, lowest), highest);
};

/** The distance between two neighbouring points on a line that is `lineWidth` wide. */
export const getPointSpacing = (pointCount: number, lineWidth: number): number => {
  return lineWidth / Math.max(pointCount - 1, 1);
};

/** Where a point is drawn, measured from the top left corner of the chart. */
export const getPointPosition = (
  points: PricePoint[],
  index: number,
  bounds: PriceBounds,
  lineWidth: number,
): ChartPosition => {
  const priceRange = bounds.high - bounds.low;
  const shareFromTop = priceRange > 0 ? (bounds.high - points[index].price) / priceRange : 0.5;

  return {
    x: index * getPointSpacing(points.length, lineWidth),
    y: shareFromTop * CHART_HEIGHT,
  };
};

/** The point closest to a finger that is `x` from the left edge of the chart. */
export const getNearestIndex = (x: number, pointCount: number, lineWidth: number): number => {
  return clamp(Math.round(x / getPointSpacing(pointCount, lineWidth)), 0, pointCount - 1);
};

/** The handle's left edge when it is as far right as it goes. */
const getLastHandleLeft = (chartWidth: number): number => {
  return chartWidth - HANDLE_WIDTH - EDGE_MARGIN;
};

/** The handle's left edge. It is centered under the point, but never leaves the chart. */
export const getHandleLeft = (pointX: number, chartWidth: number): number => {
  return clamp(pointX - HANDLE_WIDTH / 2, EDGE_MARGIN, getLastHandleLeft(chartWidth));
};

/**
 * The first point above the place where the handle rests, at the right end of the track. A finger
 * that lifts on this point or a later one sends the handle back to rest.
 */
export const getFirstRestingIndex = (
  pointCount: number,
  lineWidth: number,
  chartWidth: number,
): number => {
  return getNearestIndex(getLastHandleLeft(chartWidth), pointCount, lineWidth);
};

/** The tooltip's top left corner. It sits above the point, or beside it when there is no room. */
export const getTooltipPosition = (point: ChartPosition, chartWidth: number): ChartPosition => {
  const distanceFromPoint = DOT_RADIUS + TOOLTIP_GAP;
  const topWhenAbove = point.y - distanceFromPoint - TOOLTIP_HEIGHT;

  if (topWhenAbove >= 0) {
    const centered = point.x - TOOLTIP_WIDTH / 2;
    return {
      x: clamp(centered, EDGE_MARGIN, chartWidth - TOOLTIP_WIDTH - EDGE_MARGIN),
      y: topWhenAbove,
    };
  }

  const leftWhenOnRight = point.x + distanceFromPoint;
  const fitsOnRight = leftWhenOnRight + TOOLTIP_WIDTH <= chartWidth - EDGE_MARGIN;
  return {
    x: fitsOnRight ? leftWhenOnRight : point.x - distanceFromPoint - TOOLTIP_WIDTH,
    y: Math.max(point.y - TOOLTIP_HEIGHT / 2, 0),
  };
};
