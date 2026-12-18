import { FlatList, StyleSheet, useWindowDimensions } from 'react-native';

import { ScreenMessage } from '@/components/ScreenMessage';
import { OutdatedPrices } from '@/features/prices/OutdatedPrices';
import { PricesPlaceholder } from '@/features/prices/PricesPlaceholder';
import { selectHasPrices } from '@/features/prices/selectors';
import { useAppSelector } from '@/store/hooks';
import { spacingTokens } from '@/theme/tokens';

import { selectIsWatchlistLoaded, selectWatchlistSymbols } from './selectors';
import { WatchlistCard } from './WatchlistCard';

const COLUMN_COUNT = 2;
const SCREEN_PADDING = spacingTokens.large;
const CARD_GAP = spacingTokens.medium;

export const WatchlistGrid = () => {
  const { width: screenWidth } = useWindowDimensions();
  const symbols = useAppSelector(selectWatchlistSymbols);
  const isLoaded = useAppSelector(selectIsWatchlistLoaded);
  const hasPrices = useAppSelector(selectHasPrices);

  if (symbols.length === 0) {
    // Reading storage takes a few milliseconds, so a loading message would only flicker.
    if (!isLoaded) return null;
    return (
      <ScreenMessage
        title="Your watchlist is empty"
        description="Open a stock and tap the star to see it here."
      />
    );
  }
  if (!hasPrices) return <PricesPlaceholder />;

  // A fixed width keeps the last card the same size when it is alone in its row.
  const cardWidth = (screenWidth - SCREEN_PADDING * 2 - CARD_GAP) / COLUMN_COUNT;

  return (
    <OutdatedPrices style={styles.container}>
      <FlatList
        data={symbols}
        numColumns={COLUMN_COUNT}
        keyExtractor={(symbol) => symbol}
        renderItem={({ item: symbol }) => <WatchlistCard symbol={symbol} width={cardWidth} />}
        contentContainerStyle={styles.content}
        columnWrapperStyle={styles.row}
      />
    </OutdatedPrices>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SCREEN_PADDING,
    gap: CARD_GAP,
  },
  row: {
    gap: CARD_GAP,
  },
});
