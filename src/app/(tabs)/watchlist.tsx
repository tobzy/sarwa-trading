import { ScreenHeader } from '@/components/ScreenHeader';
import { ScreenSheet } from '@/components/ScreenSheet';
import { ConnectionLabel } from '@/features/prices/ConnectionLabel';
import { MarketSummaryLabel } from '@/features/prices/MarketSummaryLabel';
import { selectWatchlistSummary } from '@/features/watchlist/selectors';
import { WatchlistGrid } from '@/features/watchlist/WatchlistGrid';
import { colorTokens } from '@/theme/tokens';

const WatchlistScreen = () => {
  return (
    <>
      <ScreenHeader title="Watchlist">
        <MarketSummaryLabel selectSummary={selectWatchlistSummary} />
        <ConnectionLabel />
      </ScreenHeader>
      <ScreenSheet backgroundColor={colorTokens.screenBackground}>
        <WatchlistGrid />
      </ScreenSheet>
    </>
  );
};

export default WatchlistScreen;
