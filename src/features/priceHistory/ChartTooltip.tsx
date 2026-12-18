import { StyleSheet, Text, View } from 'react-native';

import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { ChartTooltipProps } from './types';

export const ChartTooltip = ({ price, time }: ChartTooltipProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.price}>{price}</Text>
      <Text style={styles.time}>{time}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacingTokens.extraSmall,
    paddingHorizontal: spacingTokens.small,
    borderRadius: radiusTokens.small,
    backgroundColor: colorTokens.cardBackground,
  },
  price: {
    ...typographyTokens.cardTitle,
    color: colorTokens.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  time: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
  },
});
