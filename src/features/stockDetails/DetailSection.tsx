import { Children, Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { DetailSectionProps } from './types';

/** A titled white card, with a divider between each child. */
export const DetailSection = ({ title, children }: DetailSectionProps) => {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.card}>
        {Children.toArray(children).map((child, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={styles.divider} /> : null}
            {child}
          </Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.small,
  },
  title: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textPrimary,
  },
  card: {
    paddingHorizontal: spacingTokens.large,
    borderRadius: radiusTokens.card,
    backgroundColor: colorTokens.cardBackground,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colorTokens.divider,
  },
});
