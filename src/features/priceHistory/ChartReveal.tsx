import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motionTokens } from '@/theme/motion';
import { colorTokens } from '@/theme/tokens';

import type { ChartRevealProps } from './types';

/**
 * Uncovers the chart from left to right the first time it appears. A panel in the header color
 * shrinks away, because clipping the chart instead would also cut off its tooltip.
 */
export const ChartReveal = ({ children }: ChartRevealProps) => {
  const coverScale = useSharedValue(1);

  useEffect(() => {
    coverScale.set(
      withTiming(0, {
        duration: motionTokens.chartRevealDuration,
        easing: Easing.inOut(Easing.cubic),
      }),
    );
  }, [coverScale]);

  const coverStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: coverScale.get() }] }));

  return (
    <View>
      {children}
      <Animated.View style={[styles.cover, coverStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colorTokens.brandPrimary,
    transformOrigin: 'right',
    pointerEvents: 'none',
  },
});
