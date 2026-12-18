import { StyleSheet, Text, View } from 'react-native';

import { ChangeLabel } from '@/components/ChangeLabel';
import { describeChange, getChangeColor, getPriceChange } from '@/features/prices/priceChange';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPercent, MISSING_VALUE } from '@/utils/format';

import type { ReturnTileProps } from './types';

/** How much the price has changed since a past price. */
export const ReturnTile = ({ label, price, pastPrice }: ReturnTileProps) => {
  const change =
    pastPrice === undefined ? undefined : getPriceChange({ price, previousClose: pastPrice });

  return (
    <View
      accessible
      accessibilityLabel={change ? `${label}, ${describeChange(change)}` : label}
      style={styles.tile}
    >
      <Text style={styles.label}>{label}</Text>
      {change ? (
        <ChangeLabel
          direction={change.direction}
          color={getChangeColor(change)}
          text={formatPercent(change.percent)}
          textStyle={typographyTokens.rowTitle}
        />
      ) : (
        <Text style={styles.missing}>{MISSING_VALUE}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    gap: spacingTokens.extraSmall,
    paddingVertical: spacingTokens.medium,
    paddingHorizontal: spacingTokens.small,
    borderRadius: radiusTokens.row,
    backgroundColor: colorTokens.cardBackground,
  },
  label: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
  },
  missing: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textSecondary,
  },
});
