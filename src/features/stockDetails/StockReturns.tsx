import { StyleSheet, Text, View } from 'react-native';

import { selectStockBySymbol } from '@/features/prices/selectors';
import { useAppSelector } from '@/store/hooks';
import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import { ReturnTile } from './ReturnTile';
import type { StockSectionProps } from './types';
import { useStockDetails } from './useStockDetails';

export const StockReturns = ({ symbol }: StockSectionProps) => {
  const price = useAppSelector((state) => selectStockBySymbol(state, symbol)?.price);
  const pastPrices = useStockDetails(symbol).data?.pastPrices;
  if (price === undefined) return null;

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Returns
      </Text>
      <View style={styles.tiles}>
        <ReturnTile label="1 week" price={price} pastPrice={pastPrices?.week} />
        <ReturnTile label="1 month" price={price} pastPrice={pastPrices?.month} />
        <ReturnTile label="1 year" price={price} pastPrice={pastPrices?.year} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.small,
  },
  title: {
    ...typographyTokens.rowTitle,
    color: colorTokens.textPrimary,
  },
  tiles: {
    flexDirection: 'row',
    gap: spacingTokens.small,
  },
});
