import { ScreenHeader } from '@/components/ScreenHeader';
import { ScreenSheet } from '@/components/ScreenSheet';
import { ConnectionLabel } from '@/features/prices/ConnectionLabel';
import { MarketSummaryLabel } from '@/features/prices/MarketSummaryLabel';
import { selectMarketSummary } from '@/features/prices/selectors';
import { StockList } from '@/features/prices/StockList';
import { selectIsOnWatchlist } from '@/features/watchlist/selectors';

const StockListScreen = () => {
  return (
    <>
      <ScreenHeader title="Stocks">
        <MarketSummaryLabel selectSummary={selectMarketSummary} />
        <ConnectionLabel />
      </ScreenHeader>
      <ScreenSheet>
        <StockList selectIsOnWatchlist={selectIsOnWatchlist} />
      </ScreenSheet>
    </>
  );
};

export default StockListScreen;
