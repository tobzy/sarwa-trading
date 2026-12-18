import { useState } from 'react';
import type { AccessibilityActionEvent, GestureResponderEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { colorTokens, radiusTokens } from '@/theme/tokens';
import { formatChartTime, formatPrice } from '@/utils/format';

import { ChartHandle } from './ChartHandle';
import {
  CHART_HEIGHT,
  DOT_RADIUS,
  getFirstRestingIndex,
  getHandleLeft,
  getNearestIndex,
  getPointPosition,
  getTooltipPosition,
  HANDLE_HEIGHT,
  HANDLE_ZONE_HEIGHT,
  LINE_END_INSET,
  TOOLTIP_HEIGHT,
  TOOLTIP_WIDTH,
} from './chartPosition';
import { ChartTooltip } from './ChartTooltip';
import type { ChartScrubberProps, ChartSelection } from './types';

const GUIDE_WIDTH = 1;
const TRACK_HEIGHT = 2;
const TRACK_TOP = CHART_HEIGHT + (HANDLE_ZONE_HEIGHT - TRACK_HEIGHT) / 2;
const HANDLE_TOP = CHART_HEIGHT + (HANDLE_ZONE_HEIGHT - HANDLE_HEIGHT) / 2;
/** How many steps a screen reader takes to cross the chart. */
const SCREEN_READER_STEPS = 20;

/**
 * Lets the user drag along the chart to read earlier prices. A touch anywhere on the chart or on
 * the strip below it picks the nearest point. The handle shows that the chart can be dragged. It
 * rests at the right end of its track, and stays wherever else the finger leaves it. For use on
 * the green header.
 *
 * It draws with plain views and knows nothing about the chart library. The chart goes in as
 * `children` and must draw its line where `getPointPosition` says.
 */
export const ChartScrubber = ({ points, bounds, range, width, children }: ChartScrubberProps) => {
  const [selection, setSelection] = useState<ChartSelection>();
  const lastIndex = points.length - 1;
  const lineWidth = width - LINE_END_INSET;

  // A point picked on one range is a different moment on another, so it is dropped.
  const selectedIndex = selection?.range === range ? selection.index : undefined;
  const isPointSelected = selectedIndex !== undefined;
  // New prices can load with fewer points than before.
  const shownIndex = Math.min(selectedIndex ?? lastIndex, lastIndex);
  const point = points[shownIndex];
  const position = getPointPosition(points, shownIndex, bounds, lineWidth);
  const tooltipPosition = getTooltipPosition(position, width);

  const price = formatPrice(point.price);
  const time = shownIndex === lastIndex ? 'Now' : formatChartTime(point.timestamp, range);

  const selectNearestPoint = (event: GestureResponderEvent) => {
    const index = getNearestIndex(event.nativeEvent.locationX, points.length, lineWidth);
    setSelection({ range, index });
  };

  /**
   * The handle stays where the finger leaves it. Left over its resting place, it goes back to the
   * latest price, so a tap on the resting handle changes nothing.
   */
  const letGo = () => {
    const firstRestingIndex = getFirstRestingIndex(points.length, lineWidth, width);
    setSelection((current) =>
      current && current.index >= firstRestingIndex ? undefined : current,
    );
  };

  /** Screen readers move through the chart in steps, and the last step returns to "Now". */
  const moveOneStep = (event: AccessibilityActionEvent) => {
    const stepSize = Math.max(Math.round(points.length / SCREEN_READER_STEPS), 1);
    const direction = event.nativeEvent.actionName === 'increment' ? 1 : -1;
    const nextIndex = Math.max(shownIndex + direction * stepSize, 0);
    setSelection(nextIndex >= lastIndex ? undefined : { range, index: nextIndex });
  };

  return (
    <View style={styles.container}>
      {children}
      <View style={styles.track} />
      {isPointSelected ? (
        <>
          <View
            // Runs down to the track, behind the handle, so it still joins up at the two ends of
            // the chart, where the handle can't be centered under the dot.
            style={[
              styles.guide,
              {
                left: position.x - GUIDE_WIDTH / 2,
                top: position.y,
                height: TRACK_TOP - position.y,
              },
            ]}
          />
          <View
            style={[styles.dot, { left: position.x - DOT_RADIUS, top: position.y - DOT_RADIUS }]}
          />
          <View style={[styles.tooltip, { left: tooltipPosition.x, top: tooltipPosition.y }]}>
            <ChartTooltip price={price} time={time} />
          </View>
        </>
      ) : null}
      <View style={[styles.handle, { left: getHandleLeft(position.x, width) }]}>
        <ChartHandle />
      </View>
      <View
        // Without this the view can be left out on a phone, and the touches would go to the chart.
        collapsable={false}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Price history"
        aria-valuetext={`${price}, ${time}`}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={moveOneStep}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // The page asks to take over as soon as the finger drifts up or down. Keep the drag.
        onResponderTerminationRequest={() => false}
        onResponderGrant={selectNearestPoint}
        onResponderMove={selectNearestPoint}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        style={styles.touchArea}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: CHART_HEIGHT + HANDLE_ZONE_HEIGHT,
  },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: TRACK_TOP,
    height: TRACK_HEIGHT,
    backgroundColor: colorTokens.chartTrackOnBrand,
  },
  guide: {
    position: 'absolute',
    width: GUIDE_WIDTH,
    backgroundColor: colorTokens.chartGuideOnBrand,
  },
  dot: {
    position: 'absolute',
    width: DOT_RADIUS * 2,
    height: DOT_RADIUS * 2,
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.textOnBrandPrimary,
  },
  tooltip: {
    position: 'absolute',
    width: TOOLTIP_WIDTH,
    height: TOOLTIP_HEIGHT,
    justifyContent: 'center',
  },
  handle: {
    position: 'absolute',
    top: HANDLE_TOP,
  },
  touchArea: {
    ...StyleSheet.absoluteFill,
  },
});
