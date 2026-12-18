import type { ErrorBoundaryProps } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

/** Replaces the whole app, so it can't use the store or the query client. */
export const AppError = ({ retry }: ErrorBoundaryProps) => {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Something went wrong
      </Text>
      <Pressable accessibilityRole="button" onPress={() => void retry()} style={styles.button}>
        <Text style={styles.label}>Try again</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacingTokens.small,
    backgroundColor: colorTokens.brandPrimary,
  },
  title: {
    ...typographyTokens.screenTitle,
    color: colorTokens.textOnBrandPrimary,
  },
  button: {
    padding: spacingTokens.medium,
  },
  label: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textOnBrandSecondary,
  },
});
