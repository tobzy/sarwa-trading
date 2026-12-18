import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { ScreenHeaderProps } from './types';

/** The green header at the top of each tab. Follow it with a ScreenSheet, which overlaps it. */
export const ScreenHeader = ({ title, children }: ScreenHeaderProps) => {
  const { top } = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: top + spacingTokens.large }]}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.details}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colorTokens.brandPrimary,
    paddingHorizontal: spacingTokens.large,
    paddingBottom: radiusTokens.sheet + spacingTokens.large,
    gap: spacingTokens.extraSmall,
  },
  title: {
    ...typographyTokens.headerTitle,
    color: colorTokens.textOnBrandPrimary,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
