import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import { StockIcon } from '@/components/StockIcon';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';

import { COMPACT_TITLE_HEIGHT, getCompactTitleOffset } from './compactTitle';
import { OutdatedPrices } from './OutdatedPrices';
import { selectStockBySymbol } from './selectors';
import type { CompactStockTitleProps } from './types';

const ICON_SIZE = 30;
/** The bar has a fixed height, so larger text is limited here. The headline has no limit. */
const MAX_TEXT_SCALE = 1.3;

/**
 * A small name and live price that slide into the top bar as the large headline scrolls away. The
 * position follows the scroll on the UI thread. Hidden from screen readers, which already read the
 * headline. With reduced motion it only fades.
 */
export const CompactStockTitle = ({
  symbol,
  scrollOffset,
  headlineBottom,
}: CompactStockTitleProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  const isMotionReduced = useReducedMotion();

  const titleStyle = useAnimatedStyle(() => {
    const offset = getCompactTitleOffset(scrollOffset.get(), headlineBottom.get());
    return {
      opacity: 1 - offset / COMPACT_TITLE_HEIGHT,
      transform: [{ translateY: isMotionReduced ? 0 : offset }],
    };
  });

  if (!stock) return null;

  return (
    <View aria-hidden style={styles.container}>
      <Animated.View style={[styles.title, titleStyle]}>
        <StockIcon name={stock.name} logoUrl={stock.logoUrl} size={ICON_SIZE} isOnBrand />
        <View style={styles.texts}>
          <Text numberOfLines={1} maxFontSizeMultiplier={MAX_TEXT_SCALE} style={styles.name}>
            {stock.name}
          </Text>
          <OutdatedPrices>
            <Text numberOfLines={1} maxFontSizeMultiplier={MAX_TEXT_SCALE} style={styles.price}>
              {formatPrice(stock.price)}
            </Text>
          </OutdatedPrices>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: COMPACT_TITLE_HEIGHT,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  title: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.small,
  },
  texts: {
    flex: 1,
  },
  name: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textOnBrandPrimary,
  },
  price: {
    ...typographyTokens.label,
    color: colorTokens.textOnBrandSecondary,
    fontVariant: ['tabular-nums'],
  },
});
