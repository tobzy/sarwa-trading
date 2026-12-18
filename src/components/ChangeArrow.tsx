import Svg, { Path } from 'react-native-svg';

import type { ChangeArrowProps } from './types';

const ARROW_PATHS = {
  up: 'M4 0.8 L7.6 7.2 L0.4 7.2 Z',
  down: 'M4 7.2 L0.4 0.8 L7.6 0.8 Z',
};

export const ChangeArrow = ({ direction, color, size }: ChangeArrowProps) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 8 8">
      <Path d={ARROW_PATHS[direction]} fill={color} />
    </Svg>
  );
};
