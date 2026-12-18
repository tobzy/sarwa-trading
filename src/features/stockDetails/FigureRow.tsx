import { StyleSheet, Text, View } from 'react-native';

import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { FigureRowProps } from './types';

export const FigureRow = ({ label, value }: FigureRowProps) => {
  return (
    <View accessible style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacingTokens.medium,
    paddingVertical: spacingTokens.medium,
  },
  label: {
    ...typographyTokens.body,
    color: colorTokens.textSecondary,
  },
  value: {
    ...typographyTokens.bodyStrong,
    flexShrink: 1,
    color: colorTokens.textPrimary,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
