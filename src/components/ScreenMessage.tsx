import { StyleSheet, Text, View } from 'react-native';

import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { ScreenMessageProps } from './types';

/** Centered message for screens that have nothing to list, such as empty and error states. */
export const ScreenMessage = ({ title, description }: ScreenMessageProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacingTokens.small,
    padding: spacingTokens.extraLarge,
  },
  title: {
    ...typographyTokens.screenTitle,
    color: colorTokens.textPrimary,
    textAlign: 'center',
  },
  description: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
    textAlign: 'center',
  },
});
