import { shallowEqual } from 'react-redux';
import { StyleSheet, Text } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { colorTokens, typographyTokens } from '@/theme/tokens';

import type { MarketSummaryLabelProps } from './types';

/** Re-renders only when a count changes, not on every price update. */
export const MarketSummaryLabel = ({ selectSummary }: MarketSummaryLabelProps) => {
  const { upCount, downCount } = useAppSelector(selectSummary, shallowEqual);
  const hasPrices = upCount + downCount > 0;

  return <Text style={styles.label}>{hasPrices ? `${upCount} up, ${downCount} down` : ''}</Text>;
};

const styles = StyleSheet.create({
  label: {
    ...typographyTokens.label,
    color: colorTokens.textOnBrandSecondary,
  },
});
