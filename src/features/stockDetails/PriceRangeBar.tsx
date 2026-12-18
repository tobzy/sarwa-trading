import { StyleSheet, Text, View } from 'react-native';

import { ChangeLabel } from '@/components/ChangeLabel';
import { describeChange, getChangeColor, getPriceChange } from '@/features/prices/priceChange';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPercent, formatPrice } from '@/utils/format';

import { getRangePosition } from './rangePosition';
import type { PriceRangeBarProps } from './types';

const BAR_HEIGHT = 6;
const MARKER_WIDTH = 4;
const MARKER_HEIGHT = 16;

/**
 * Shows where the price sits between its low and high. The filled part runs from the starting price
 * to the current one, so its length and color show the move.
 */
export const PriceRangeBar = ({ label, low, high, price, startPrice }: PriceRangeBarProps) => {
  const change =
    startPrice === undefined ? undefined : getPriceChange({ price, previousClose: startPrice });
  // Without both ends there is no position to show, so the bar stays empty.
  const hasRange = Number.isFinite(low) && Number.isFinite(high);
  const pricePosition = getRangePosition(price, low, high);
  const startPosition =
    startPrice === undefined ? pricePosition : getRangePosition(startPrice, low, high);
  const changeLabel = change ? `, ${describeChange(change)}` : '';

  return (
    <View
      accessible
      accessibilityLabel={`${label}${changeLabel}: low ${formatPrice(low)}, high ${formatPrice(high)}`}
      style={styles.container}
    >
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        {change ? (
          <ChangeLabel
            direction={change.direction}
            color={getChangeColor(change)}
            text={formatPercent(change.percent)}
            textStyle={typographyTokens.cardTitle}
          />
        ) : null}
      </View>
      <View style={styles.bar}>
        {hasRange && change ? (
          <View
            style={[
              styles.move,
              {
                left: `${Math.min(startPosition, pricePosition)}%`,
                width: `${Math.abs(pricePosition - startPosition)}%`,
                backgroundColor: getChangeColor(change),
              },
            ]}
          />
        ) : null}
        {hasRange ? <View style={[styles.marker, { left: `${pricePosition}%` }]} /> : null}
      </View>
      <View style={styles.row}>
        <Text style={styles.limit}>Low {formatPrice(low)}</Text>
        <Text style={styles.limit}>High {formatPrice(high)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.medium,
    paddingVertical: spacingTokens.medium,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    ...typographyTokens.body,
    color: colorTokens.textSecondary,
  },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.divider,
  },
  move: {
    position: 'absolute',
    height: BAR_HEIGHT,
    borderRadius: radiusTokens.pill,
  },
  marker: {
    position: 'absolute',
    top: (BAR_HEIGHT - MARKER_HEIGHT) / 2,
    width: MARKER_WIDTH,
    height: MARKER_HEIGHT,
    marginLeft: -MARKER_WIDTH / 2,
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.brandPrimary,
  },
  limit: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
    fontVariant: ['tabular-nums'],
  },
});
