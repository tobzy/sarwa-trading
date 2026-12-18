import { StyleSheet, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';

import { selectConnectionStatus } from './selectors';
import type { OutdatedPricesProps } from './types';

/** Fades its content until the connection is live, because the prices in it may be old. */
export const OutdatedPrices = ({ style, children }: OutdatedPricesProps) => {
  const isOutdated = useAppSelector(selectConnectionStatus) !== 'connected';

  return <View style={[style, isOutdated && styles.outdated]}>{children}</View>;
};

const styles = StyleSheet.create({
  outdated: {
    opacity: 0.5,
  },
});
