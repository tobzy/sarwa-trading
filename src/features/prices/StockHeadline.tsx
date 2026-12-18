import { StyleSheet, Text, View } from 'react-native';

import { ChangeLabel } from '@/components/ChangeLabel';
import { StockIcon } from '@/components/StockIcon';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatPercent, formatPrice } from '@/utils/format';

import { ConnectionLabel } from './ConnectionLabel';
import { OutdatedPrices } from './OutdatedPrices';
import { getPriceChange } from './priceChange';
import { selectStockBySymbol } from './selectors';
import type { StockHeadlineProps } from './types';

const ARROW_SIZE = 10;

/** The stock's name, live price and change. For use on the green header. */
export const StockHeadline = ({ symbol }: StockHeadlineProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  if (!stock) return null;

  const { amount, percent, direction } = getPriceChange(stock);
  const changeColor =
    direction === 'up' ? colorTokens.priceUpOnBrand : colorTokens.priceDownOnBrand;

  return (
    <View style={styles.container}>
      <View style={styles.nameRow}>
        <StockIcon name={stock.name} logoUrl={stock.logoUrl} isOnBrand />
        <Text accessibilityRole="header" numberOfLines={1} style={styles.name}>
          {stock.name} <Text style={styles.symbol}>{symbol}</Text>
        </Text>
      </View>
      <OutdatedPrices>
        <Text style={styles.price}>{formatPrice(stock.price)}</Text>
      </OutdatedPrices>
      <View style={styles.changeRow}>
        <OutdatedPrices>
          <ChangeLabel
            direction={direction}
            color={changeColor}
            text={`${formatPrice(Math.abs(amount))} (${formatPercent(percent)}) today`}
            textStyle={typographyTokens.cardTitle}
            arrowSize={ARROW_SIZE}
            accessibilityLabel={`${direction} ${formatPrice(Math.abs(amount))}, ${formatPercent(percent)} today`}
          />
        </OutdatedPrices>
        <ConnectionLabel />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.extraSmall,
    paddingHorizontal: spacingTokens.large,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.small,
  },
  name: {
    ...typographyTokens.screenTitle,
    flex: 1,
    color: colorTokens.textOnBrandPrimary,
  },
  symbol: {
    ...typographyTokens.screenTitleLight,
    color: colorTokens.textOnBrandSecondary,
  },
  price: {
    ...typographyTokens.balanceValue,
    color: colorTokens.textOnBrandPrimary,
    fontVariant: ['tabular-nums'],
  },
  changeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacingTokens.small,
  },
});
