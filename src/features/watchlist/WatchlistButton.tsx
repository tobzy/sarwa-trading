import { Pressable, StyleSheet } from 'react-native';

import { StarIcon } from '@/components/StarIcon';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colorTokens } from '@/theme/tokens';

import { selectIsOnWatchlist } from './selectors';
import type { WatchlistButtonProps } from './types';
import { watchlistToggled } from './watchlistSlice';

const STAR_SIZE = 24;
/** The smallest size that is comfortable to tap. */
const TOUCH_SIZE = 44;

/** Adds or removes a stock from the watchlist. For use on the green header. */
export const WatchlistButton = ({ symbol }: WatchlistButtonProps) => {
  const dispatch = useAppDispatch();
  const isOnWatchlist = useAppSelector((state) => selectIsOnWatchlist(state, symbol));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isOnWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
      onPress={() => dispatch(watchlistToggled(symbol))}
      style={styles.button}
    >
      <StarIcon
        size={STAR_SIZE}
        color={isOnWatchlist ? colorTokens.watchlistStarOnBrand : colorTokens.textOnBrandPrimary}
        isFilled={isOnWatchlist}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
