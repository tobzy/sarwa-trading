import { selectStockBySymbol } from '@/features/prices/selectors';
import { useAppSelector } from '@/store/hooks';

import { DetailSection } from './DetailSection';
import { PriceRangeBar } from './PriceRangeBar';
import type { StockSectionProps } from './types';
import { useStockDetails } from './useStockDetails';

export const PriceRanges = ({ symbol }: StockSectionProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  const yearAgoPrice = useStockDetails(symbol).data?.pastPrices.year;
  if (!stock) return null;

  return (
    <DetailSection title="Price range">
      <PriceRangeBar
        label="24 hours"
        low={stock.dayLow}
        high={stock.dayHigh}
        price={stock.price}
        // The price 24 hours ago. The previous close can be older than the low and high.
        startPrice={stock.recentPrices[0]}
      />
      <PriceRangeBar
        label="1 year"
        low={stock.yearLow}
        high={stock.yearHigh}
        price={stock.price}
        startPrice={yearAgoPrice}
      />
    </DetailSection>
  );
};
