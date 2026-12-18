import { StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import { selectConnectionStatus } from './selectors';

const DOT_SIZE = 7;
const STATUS_LABELS = {
  connecting: 'Connecting…',
  connected: 'Live, simulated prices',
  reconnecting: 'Reconnecting…',
};

/** Tells the user whether the prices on screen are live. For use on the green header. */
export const ConnectionLabel = () => {
  const status = useAppSelector(selectConnectionStatus);
  const dotColor =
    status === 'connected' ? colorTokens.priceUpOnBrand : colorTokens.watchlistStarOnBrand;

  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.label}>{STATUS_LABELS[status]}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.small,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radiusTokens.pill,
  },
  label: {
    ...typographyTokens.label,
    color: colorTokens.textOnBrandSecondary,
  },
});
