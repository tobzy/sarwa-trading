import { StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatChartStart } from '@/utils/format';

import { getPriceBounds } from './chartData';
import { CHART_HEIGHT, DOT_RADIUS, getPointSpacing, LINE_END_INSET } from './chartPosition';
import { ChartScrubber } from './ChartScrubber';
import type { PriceHistoryChartProps } from './types';

const LINE_WIDTH = 2;
const LIBRARY_SHIFT = 1;

/**
 * The only file that uses the chart library, so it can be swapped without touching the screen.
 * The library draws the line. `ChartScrubber` adds the dragging. For use on the green header.
 */
export const PriceHistoryChart = ({ points, range, width }: PriceHistoryChartProps) => {
  const bounds = getPriceBounds(points);
  const lastIndex = points.length - 1;

  return (
    <View>
      <ChartScrubber points={points} bounds={bounds} range={range} width={width}>
        <LineChart
          data={points.map(({ price }, index) => ({
            value: price,
            hideDataPoint: index !== lastIndex,
          }))}
          width={width}
          height={CHART_HEIGHT}
          yAxisOffset={bounds.low}
          maxValue={bounds.high - bounds.low}
          spacing={getPointSpacing(points.length, width - LINE_END_INSET)}
          initialSpacing={0}
          endSpacing={LINE_END_INSET}
          // The library keeps room for an axis on the left and above the line, then draws 1 point
          // higher than that. With these three, the line is exactly where the scrubber expects it.
          yAxisLabelWidth={0}
          yAxisThickness={0}
          yAxisExtraHeight={LIBRARY_SHIFT}
          hideAxesAndRules
          xAxisLabelsHeight={0}
          disableScroll
          color={colorTokens.chartLineOnBrand}
          thickness={LINE_WIDTH}
          dataPointsColor={colorTokens.chartLineOnBrand}
          dataPointsRadius={DOT_RADIUS}
          areaChart
          startFillColor={colorTokens.chartLineOnBrand}
          endFillColor={colorTokens.chartLineOnBrand}
          startOpacity={0.3}
          endOpacity={0.02}
        />
      </ChartScrubber>
      <View style={styles.dates}>
        <Text style={styles.date}>{formatChartStart(points[0].timestamp, range)}</Text>
        <Text style={styles.date}>Now</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacingTokens.large,
  },
  date: {
    ...typographyTokens.label,
    color: colorTokens.textOnBrandSecondary,
  },
});
