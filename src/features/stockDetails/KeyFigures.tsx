import { selectStockBySymbol } from '@/features/prices/selectors';
import { useAppSelector } from '@/store/hooks';
import { formatCompactNumber, formatPrice, formatRatio } from '@/utils/format';

import { DetailSection } from './DetailSection';
import { FigureRow } from './FigureRow';
import type { StockSectionProps } from './types';
import { useStockDetails } from './useStockDetails';

/** Market cap and price to earnings use the live price, so they move with it. */
export const KeyFigures = ({ symbol }: StockSectionProps) => {
  const stock = useAppSelector((state) => selectStockBySymbol(state, symbol));
  const { data: details } = useStockDetails(symbol);
  if (!stock) return null;

  const marketCap = details && stock.price * details.sharesOutstanding;
  const priceToEarnings = details && stock.price / details.earningsPerShare;

  return (
    <DetailSection title="Key figures">
      <FigureRow label="Previous close" value={formatPrice(stock.previousClose)} />
      <FigureRow label="Volume" value={formatCompactNumber(details?.volume)} />
      <FigureRow label="Average volume" value={formatCompactNumber(details?.averageVolume)} />
      <FigureRow label="Market cap" value={formatCompactNumber(marketCap, '$')} />
      <FigureRow label="Price to earnings" value={formatRatio(priceToEarnings)} />
    </DetailSection>
  );
};
