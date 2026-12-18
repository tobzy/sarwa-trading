import { StyleSheet, Text, View } from 'react-native';

import { spacingTokens } from '@/theme/tokens';

import { ChangeArrow } from './ChangeArrow';
import type { ChangeLabelProps } from './types';

const DEFAULT_ARROW_SIZE = 8;

/**
 * An arrow and a figure in the same color, such as "▲ 0.63%". The arrow is always there, so the
 * direction never depends on color alone.
 */
export const ChangeLabel = ({
  direction,
  color,
  text,
  textStyle,
  arrowSize = DEFAULT_ARROW_SIZE,
  accessibilityLabel,
}: ChangeLabelProps) => {
  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
      style={styles.container}
    >
      <ChangeArrow direction={direction} color={color} size={arrowSize} />
      <Text style={[textStyle, styles.text, { color }]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.extraSmall,
  },
  text: {
    fontVariant: ['tabular-nums'],
  },
});
