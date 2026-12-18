import { StyleSheet, View } from 'react-native';

import { ChangeLabel } from '@/components/ChangeLabel';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPercent } from '@/utils/format';

import type { PriceChangeBadgeProps } from './types';

/** Shows the change with an arrow as well as a color, so it works for color-blind users. */
export const PriceChangeBadge = ({ change }: PriceChangeBadgeProps) => {
  const isUp = change.direction === 'up';
  const textColor = isUp ? colorTokens.priceUpBadgeText : colorTokens.priceDownBadgeText;
  const backgroundColor = isUp
    ? colorTokens.priceUpBadgeBackground
    : colorTokens.priceDownBadgeBackground;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ChangeLabel
        direction={change.direction}
        color={textColor}
        text={formatPercent(change.percent)}
        textStyle={typographyTokens.badge}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacingTokens.small,
    paddingVertical: spacingTokens.tiny,
    borderRadius: radiusTokens.pill,
  },
});
