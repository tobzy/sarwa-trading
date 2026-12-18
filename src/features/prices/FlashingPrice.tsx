import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';

import type { FlashingPriceProps } from './types';

const FLASH_DURATION = 700;

/**
 * Shows a price that flashes green or red when it changes. The fade runs on the UI thread, and is
 * skipped when the phone is set to reduce motion.
 */
export const FlashingPrice = ({ price }: FlashingPriceProps) => {
  const previousPrice = useRef(price);
  const flashOpacity = useSharedValue(0);
  const flashColor = useSharedValue<string>(colorTokens.priceUpFlash);

  useEffect(() => {
    if (price === previousPrice.current) return;

    const isUp = price > previousPrice.current;
    previousPrice.current = price;
    flashColor.set(isUp ? colorTokens.priceUpFlash : colorTokens.priceDownFlash);
    flashOpacity.set(
      withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: FLASH_DURATION })),
    );
  }, [price, flashColor, flashOpacity]);

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.get(),
    backgroundColor: flashColor.get(),
  }));

  return (
    <View>
      <Animated.View style={[styles.flash, flashStyle]} />
      <Text style={styles.price}>{formatPrice(price)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  flash: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -spacingTokens.extraSmall,
    right: -spacingTokens.extraSmall,
    borderRadius: radiusTokens.small,
  },
  price: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textPrimary,
    fontVariant: ['tabular-nums'],
  },
});
