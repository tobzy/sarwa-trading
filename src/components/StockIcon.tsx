import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colorTokens, radiusTokens, typographyTokens } from '@/theme/tokens';

import type { StockIconProps } from './types';

const DEFAULT_SIZE = 38;

/**
 * Shows the company's logo in a circle. The stock's first letter is always underneath, so it shows
 * while the logo loads, when there is no logo and when it fails to load.
 */
export const StockIcon = ({
  name,
  logoUrl,
  size = DEFAULT_SIZE,
  isOnBrand = false,
}: StockIconProps) => {
  // Remembers the address that failed, not just "failed", so a new address gets its own try.
  const [failedLogoUrl, setFailedLogoUrl] = useState<string>();
  const hasLogo = logoUrl !== undefined && logoUrl !== failedLogoUrl;

  return (
    <View
      style={[
        styles.container,
        isOnBrand && styles.containerOnBrand,
        // Logos have a white background, which needs an edge on a white screen.
        hasLogo && !isOnBrand && styles.outlined,
        { width: size, height: size },
      ]}
    >
      <Text allowFontScaling={false} style={[styles.letter, isOnBrand && styles.letterOnBrand]}>
        {name.charAt(0)}
      </Text>
      {hasLogo ? (
        <Image
          testID="stock-logo"
          source={logoUrl}
          onError={() => setFailedLogoUrl(logoUrl)}
          style={styles.logo}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.stockIconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  containerOnBrand: {
    backgroundColor: colorTokens.stockIconBackgroundOnBrand,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  letter: {
    ...typographyTokens.priceValue,
    color: colorTokens.brandPrimary,
  },
  letterOnBrand: {
    color: colorTokens.textOnBrandPrimary,
  },
  logo: {
    ...StyleSheet.absoluteFill,
  },
});
