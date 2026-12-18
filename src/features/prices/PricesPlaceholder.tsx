import { ScreenMessage } from '@/components/ScreenMessage';
import { useAppSelector } from '@/store/hooks';

import { selectConnectionStatus } from './selectors';

/** Shown until the first prices arrive. */
export const PricesPlaceholder = () => {
  const connectionStatus = useAppSelector(selectConnectionStatus);

  return connectionStatus === 'reconnecting' ? (
    <ScreenMessage title="Can't reach the price server" description="Trying again…" />
  ) : (
    <ScreenMessage title="Loading prices…" />
  );
};
