import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motionTokens } from '@/theme/motion';

import type { SlideInProps } from './types';

/**
 * Fades its content in while it slides up, once, when it first appears. Used instead of Reanimated's
 * `entering` prop, which shows the content for a moment before it animates on web.
 */
export const SlideIn = ({ distance, delay = 0, style, children }: SlideInProps) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withDelay(
        delay,
        withTiming(1, { duration: motionTokens.slideDuration, easing: Easing.out(Easing.cubic) }),
      ),
    );
  }, [progress, delay]);

  const slideStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * distance }],
  }));

  return <Animated.View style={[style, slideStyle]}>{children}</Animated.View>;
};
