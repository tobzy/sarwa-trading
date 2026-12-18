import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MiniChart } from '@/components/MiniChart';
import { StarIcon } from '@/components/StarIcon';
import { StockIcon } from '@/components/StockIcon';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import { FlashingPrice } from './FlashingPrice';
import { describeStock, getChangeColor, getPriceChange } from './priceChange';
import { PriceChangeBadge } from './PriceChangeBadge';
import { selectStockBySymbol } from './selectors';
import type { StockRowProps } from './types';

const ROW_HEIGHT = 68;
const PRICE_COLUMN_WIDTH = 84;
const STAR_SIZE = 12;

/** Reads only its own stock from the store, so a price change re-renders one row, not the list. */
export const StockRow = ({ symbol, selectIsOnWatchlist }: StockRowProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  const isOnWatchlist = useAppSelector((state) => selectIsOnWatchlist(state, symbol));
  if (!stock) return null;

  const { name, logoUrl, price, recentPrices } = stock;
  const change = getPriceChange(stock);

  return (
    <Link href={{ pathname: '/stock/[symbol]', params: { symbol } }} asChild>
      <Pressable
        accessibilityLabel={`${describeStock(stock)}${isOnWatchlist ? ', on your watchlist' : ''}`}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <StockIcon name={name} logoUrl={logoUrl} />
            <View style={styles.nameColumn}>
              <Text numberOfLines={1} style={styles.name}>
                {name}
              </Text>
              <View style={styles.symbolRow}>
                <Text style={styles.symbol}>{symbol}</Text>
                {isOnWatchlist ? (
                  <StarIcon size={STAR_SIZE} color={colorTokens.watchlistStar} isFilled />
                ) : null}
              </View>
            </View>
            <MiniChart values={[...recentPrices, price]} color={getChangeColor(change)} />
            <View style={styles.priceColumn}>
              <FlashingPrice price={price} />
              <PriceChangeBadge change={change} />
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.medium,
    paddingHorizontal: spacingTokens.large,
    paddingVertical: spacingTokens.small,
  },
  pressed: {
    backgroundColor: colorTokens.screenBackground,
  },
  nameColumn: {
    flex: 1,
    gap: spacingTokens.tiny,
  },
  name: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textPrimary,
  },
  symbolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.extraSmall,
  },
  symbol: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
  },
  priceColumn: {
    minWidth: PRICE_COLUMN_WIDTH,
    alignItems: 'flex-end',
    gap: spacingTokens.extraSmall,
  },
});
