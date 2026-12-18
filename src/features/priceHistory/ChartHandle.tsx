import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colorTokens, radiusTokens } from '@/theme/tokens';

import { HANDLE_HEIGHT, HANDLE_WIDTH } from './chartPosition';

const ARROWS_WIDTH = 16;
const ARROWS_HEIGHT = 8;
/** One arrow pointing left and one pointing right, to show which way the handle moves. */
const ARROWS_PATH = 'M0.5 4 L5.5 0.5 L5.5 7.5 Z M15.5 4 L10.5 0.5 L10.5 7.5 Z';

/** The grip under the chart. It only shows where to drag: `ChartScrubber` handles the touches. */
export const ChartHandle = () => {
  return (
    <View style={styles.handle}>
      <Svg
        width={ARROWS_WIDTH}
        height={ARROWS_HEIGHT}
        viewBox={`0 0 ${ARROWS_WIDTH} ${ARROWS_HEIGHT}`}
      >
        <Path d={ARROWS_PATH} fill={colorTokens.brandPrimary} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  handle: {
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    borderRadius: radiusTokens.pill,
    backgroundColor: colorTokens.textOnBrandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
