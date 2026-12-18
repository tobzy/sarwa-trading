import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { selectStockBySymbol } from '@/features/prices/selectors';
import type { HistoryRange } from '@/services/types';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import { withLivePrice } from './chartData';
import { CHART_HEIGHT, HANDLE_ZONE_HEIGHT } from './chartPosition';
import { ChartReveal } from './ChartReveal';
import { PriceHistoryChart } from './PriceHistoryChart';
import { RangeTabs } from './RangeTabs';
import type { PriceHistoryPanelProps } from './types';
import { usePriceHistory } from './usePriceHistory';

const DATES_HEIGHT = 16;
/** Keeps the page from jumping when the chart replaces the loading or error state. */
const CHART_AREA_HEIGHT = CHART_HEIGHT + HANDLE_ZONE_HEIGHT + DATES_HEIGHT;

/** The chart and its range tabs. For use on the green header. */
export const PriceHistoryPanel = ({ symbol }: PriceHistoryPanelProps) => {
  const { width } = useWindowDimensions();
  const [selectedRange, setSelectedRange] = useState<HistoryRange>('1D');
  const livePrice = useAppSelector((state) => selectStockBySymbol(state, symbol)?.price);
  const {
    data: history,
    isError,
    isPlaceholderData,
    refetch,
  } = usePriceHistory(symbol, selectedRange);

  const renderChart = () => {
    if (history && history.points.length > 0 && livePrice !== undefined) {
      return (
        <View style={isPlaceholderData && styles.outdated}>
          <ChartReveal>
            <PriceHistoryChart
              points={withLivePrice(history.points, livePrice)}
              range={history.range}
              width={width}
            />
          </ChartReveal>
        </View>
      );
    }

    if (isError) {
      return (
        <View style={styles.message}>
          <Text style={styles.errorText}>{"Couldn't load the price history."}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void refetch()}
            style={styles.retryButton}
          >
            <Text style={styles.retryLabel}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.message}>
        <ActivityIndicator
          accessibilityLabel="Loading price history"
          color={colorTokens.textOnBrandSecondary}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartArea}>{renderChart()}</View>
      <RangeTabs selectedRange={selectedRange} onSelectRange={setSelectedRange} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.small,
  },
  chartArea: {
    minHeight: CHART_AREA_HEIGHT,
    justifyContent: 'center',
  },
  outdated: {
    opacity: 0.5,
  },
  message: {
    alignItems: 'center',
    gap: spacingTokens.medium,
  },
  errorText: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textOnBrandPrimary,
  },
  retryButton: {
    paddingVertical: spacingTokens.medium,
    paddingHorizontal: spacingTokens.extraLarge,
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.stockIconBackgroundOnBrand,
  },
  retryLabel: {
    ...typographyTokens.cardTitle,
    color: colorTokens.textOnBrandPrimary,
  },
});
