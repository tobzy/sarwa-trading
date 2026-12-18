import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HISTORY_RANGES } from '@/services/constants';
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from '@/theme/tokens';

import type { RangeTabsProps } from './types';

const TAB_HEIGHT = 44;
const RANGE_NAMES = { '1D': '1 day', '1W': '1 week', '1M': '1 month', '1Y': '1 year' };

export const RangeTabs = ({ selectedRange, onSelectRange }: RangeTabsProps) => {
  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {HISTORY_RANGES.map((range) => {
        const isSelected = range === selectedRange;
        return (
          <Pressable
            key={range}
            accessibilityRole="tab"
            accessibilityLabel={RANGE_NAMES[range]}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectRange(range)}
            style={styles.tab}
          >
            <View style={[styles.pill, isSelected && styles.selectedPill]}>
              <Text style={[styles.label, isSelected && styles.selectedLabel]}>{range}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: spacingTokens.large,
  },
  tab: {
    flex: 1,
    height: TAB_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    paddingVertical: spacingTokens.small,
    paddingHorizontal: spacingTokens.large,
    borderRadius: radiusTokens.pill,
  },
  selectedPill: {
    backgroundColor: colorTokens.textOnBrandPrimary,
  },
  label: {
    ...typographyTokens.cardTitle,
    color: colorTokens.textOnBrandSecondary,
  },
  selectedLabel: {
    color: colorTokens.brandPrimary,
  },
});
