import Svg, { Path } from 'react-native-svg';

import type { StarIconProps } from './types';

const STAR_PATH = 'M12 3.2l2.7 5.6 6.1 0.8-4.5 4.2 1.1 6.1L12 16.9l-5.4 3 1.1-6.1L3.2 9.6l6.1-0.8z';

/** Drawn by hand because expo-symbols has no filled star on Android and web. */
export const StarIcon = ({ size, color, isFilled }: StarIconProps) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={STAR_PATH}
        fill={isFilled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
};
