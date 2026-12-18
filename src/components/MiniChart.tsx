import Svg, { Path } from 'react-native-svg';

import { buildLinePath } from '@/utils/linePath';

import type { MiniChartProps } from './types';

const DEFAULT_WIDTH = 56;
const DEFAULT_HEIGHT = 28;
const STROKE_WIDTH = 1.6;

/** A small line with no labels, to show the shape of recent prices at a glance. */
export const MiniChart = ({
  values,
  color,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: MiniChartProps) => {
  return (
    <Svg width={width} height={height}>
      <Path
        d={buildLinePath(values, width, height, STROKE_WIDTH)}
        fill="none"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
