import { StyleSheet, View } from 'react-native';

import { colorTokens, radiusTokens } from '@/theme/tokens';

import type { ScreenSheetProps } from './types';

/** The sheet with rounded top corners that overlaps the green header. */
export const ScreenSheet = ({
  children,
  backgroundColor = colorTokens.cardBackground,
}: ScreenSheetProps) => {
  return <View style={[styles.container, { backgroundColor }]}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: -radiusTokens.sheet,
    borderTopLeftRadius: radiusTokens.sheet,
    borderTopRightRadius: radiusTokens.sheet,
    overflow: 'hidden',
  },
});
