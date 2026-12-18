import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenMessage } from '@/components/ScreenMessage';
import { ScreenSheet } from '@/components/ScreenSheet';
import { SlideIn } from '@/components/SlideIn';
import { StockDetailBar } from '@/components/StockDetailBar';
import { PriceHistoryPanel } from '@/features/priceHistory/PriceHistoryPanel';
import { CompactStockTitle } from '@/features/prices/CompactStockTitle';
import { OutdatedPrices } from '@/features/prices/OutdatedPrices';
import { PricesPlaceholder } from '@/features/prices/PricesPlaceholder';
import { selectHasPrices, selectStockBySymbol } from '@/features/prices/selectors';
import { StockHeadline } from '@/features/prices/StockHeadline';
import { AboutStock } from '@/features/stockDetails/AboutStock';
import { KeyFigures } from '@/features/stockDetails/KeyFigures';
import { PriceRanges } from '@/features/stockDetails/PriceRanges';
import { StockReturns } from '@/features/stockDetails/StockReturns';
import { WatchlistButton } from '@/features/watchlist/WatchlistButton';
import { useAppSelector } from '@/store/hooks';
import { motionTokens } from '@/theme/motion';
import { colorTokens, radiusTokens, spacingTokens } from '@/theme/tokens';

const SHEET_SLIDE_DISTANCE = 60;

const StockDetailScreen = () => {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const { bottom } = useSafeAreaInsets();
  const hasPrices = useAppSelector(selectHasPrices);
  const isKnownStock = useAppSelector((state) => Boolean(selectStockBySymbol(state, symbol)));
  const scrollOffset = useSharedValue(0);
  const headlineBottom = useSharedValue(0);

  const handleScroll = useAnimatedScrollHandler((event) => {
    scrollOffset.set(event.contentOffset.y);
  });

  const measureHeadline = ({ nativeEvent }: LayoutChangeEvent) => {
    headlineBottom.set(nativeEvent.layout.y + nativeEvent.layout.height);
  };

  if (!isKnownStock) {
    return (
      <>
        <View style={styles.emptyHeader}>
          <StockDetailBar />
        </View>
        <ScreenSheet>
          {hasPrices ? (
            <ScreenMessage title="Stock not found" description={`We don't have ${symbol}.`} />
          ) : (
            <PricesPlaceholder />
          )}
        </ScreenSheet>
      </>
    );
  }

  return (
    <>
      <StockDetailBar>
        <CompactStockTitle
          symbol={symbol}
          scrollOffset={scrollOffset}
          headlineBottom={headlineBottom}
        />
        <WatchlistButton symbol={symbol} />
      </StockDetailBar>
      <Animated.ScrollView
        onScroll={handleScroll}
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View onLayout={measureHeadline}>
            <SlideIn distance={spacingTokens.extraLarge}>
              <StockHeadline symbol={symbol} />
            </SlideIn>
          </View>
          <PriceHistoryPanel symbol={symbol} />
        </View>
        <SlideIn
          distance={SHEET_SLIDE_DISTANCE}
          delay={motionTokens.sheetDelay}
          style={styles.sheet}
        >
          <ScreenSheet backgroundColor={colorTokens.screenBackground}>
            <View style={[styles.sections, { paddingBottom: bottom + spacingTokens.extraLarge }]}>
              <OutdatedPrices style={styles.liveSections}>
                <StockReturns symbol={symbol} />
                <PriceRanges symbol={symbol} />
                <KeyFigures symbol={symbol} />
              </OutdatedPrices>
              <AboutStock symbol={symbol} />
            </View>
          </ScreenSheet>
        </SlideIn>
      </Animated.ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  emptyHeader: {
    paddingBottom: radiusTokens.sheet + spacingTokens.medium,
    backgroundColor: colorTokens.brandPrimary,
  },
  header: {
    gap: spacingTokens.small,
    paddingTop: spacingTokens.small,
    paddingBottom: radiusTokens.sheet + spacingTokens.medium,
    backgroundColor: colorTokens.brandPrimary,
  },
  sheet: {
    flex: 1,
  },
  sections: {
    gap: spacingTokens.extraLarge,
    padding: spacingTokens.large,
    paddingTop: spacingTokens.extraLarge,
  },
  liveSections: {
    gap: spacingTokens.extraLarge,
  },
});

export default StockDetailScreen;
