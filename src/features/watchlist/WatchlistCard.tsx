import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MiniChart } from '@/components/MiniChart';
import { StockIcon } from '@/components/StockIcon';
import { FlashingPrice } from '@/features/prices/FlashingPrice';
import { describeStock, getChangeColor, getPriceChange } from '@/features/prices/priceChange';
import { PriceChangeBadge } from '@/features/prices/PriceChangeBadge';
import { selectStockBySymbol } from '@/features/prices/selectors';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { WatchlistCardProps } from './types';

const CARD_PADDING = spacingTokens.medium;
const CHART_HEIGHT = 44;
const ICON_SIZE = 32;

export const WatchlistCard = ({ symbol, width }: WatchlistCardProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  if (!stock) return null;

  const { name, logoUrl, price, recentPrices } = stock;
  const change = getPriceChange(stock);

  return (
    <Link href={{ pathname: '/stock/[symbol]', params: { symbol } }} asChild>
      <Pressable accessibilityLabel={describeStock(stock)}>
        {({ pressed }) => (
          <View style={[styles.card, { width }, pressed && styles.pressed]}>
            <View style={styles.heading}>
              <StockIcon name={name} logoUrl={logoUrl} size={ICON_SIZE} />
              <View style={styles.nameColumn}>
                <Text numberOfLines={1} style={styles.name}>
                  {name}
                </Text>
                <Text style={styles.symbol}>{symbol}</Text>
              </View>
            </View>
            <MiniChart
              values={[...recentPrices, price]}
              color={getChangeColor(change)}
              width={width - CARD_PADDING * 2}
              height={CHART_HEIGHT}
            />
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
  card: {
    gap: spacingTokens.medium,
    padding: CARD_PADDING,
    borderRadius: radiusTokens.card,
    backgroundColor: colorTokens.cardBackground,
  },
  pressed: {
    opacity: 0.7,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingTokens.small,
  },
  nameColumn: {
    flex: 1,
    gap: spacingTokens.tiny,
  },
  name: {
    ...typographyTokens.cardTitle,
    color: colorTokens.textPrimary,
  },
  symbol: {
    ...typographyTokens.label,
    color: colorTokens.textSecondary,
  },
  priceColumn: {
    alignItems: 'flex-start',
    gap: spacingTokens.small,
  },
});
