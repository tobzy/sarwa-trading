import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colorTokens, spacingTokens } from '@/theme/tokens';

const ICON_SIZE = 24;
const TOUCH_SIZE = 44;

/** A link can open a stock directly. There is nothing to go back to then, so go to the list. */
const goBack = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
};

/** The back button, with anything else to its right. For use on the green header. */
export const StockDetailBar = ({ children }: PropsWithChildren) => {
  const { top } = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: top + spacingTokens.extraSmall }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={goBack}
        style={styles.backButton}
      >
        <SymbolView
          name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
          tintColor={colorTokens.textOnBrandPrimary}
          size={ICON_SIZE}
        />
      </Pressable>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacingTokens.small,
    backgroundColor: colorTokens.brandPrimary,
  },
  backButton: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
