import { FlatList, StyleSheet, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { colorTokens, spacingTokens } from '@/theme/tokens';

import { OutdatedPrices } from './OutdatedPrices';
import { PricesPlaceholder } from './PricesPlaceholder';
import { selectStockSymbols } from './selectors';
import { StockRow } from './StockRow';
import type { StockListProps } from './types';

const RowDivider = () => <View style={styles.divider} />;

export const StockList = ({ selectIsOnWatchlist }: StockListProps) => {
  const symbols = useAppSelector(selectStockSymbols);

  if (symbols.length === 0) return <PricesPlaceholder />;

  return (
    <OutdatedPrices style={styles.container}>
      <FlatList
        data={symbols}
        keyExtractor={(symbol) => symbol}
        renderItem={({ item: symbol }) => (
          <StockRow symbol={symbol} selectIsOnWatchlist={selectIsOnWatchlist} />
        )}
        ItemSeparatorComponent={RowDivider}
        contentContainerStyle={styles.content}
      />
    </OutdatedPrices>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingVertical: spacingTokens.small,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: spacingTokens.large,
    backgroundColor: colorTokens.divider,
  },
});
