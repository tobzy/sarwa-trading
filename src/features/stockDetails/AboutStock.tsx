import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colorTokens, spacingTokens, typographyTokens } from '@/theme/tokens';
import { formatText } from '@/utils/format';

import { DetailSection } from './DetailSection';
import { FigureRow } from './FigureRow';
import type { StockSectionProps } from './types';
import { useStockDetails } from './useStockDetails';

export const AboutStock = ({ symbol }: StockSectionProps) => {
  const { data: details, isError, refetch } = useStockDetails(symbol);

  if (isError && !details) {
    return (
      <DetailSection title="About">
        <View style={styles.error}>
          <Text style={styles.description}>{"Couldn't load the company details."}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void refetch()}
            style={styles.retryButton}
          >
            <Text style={styles.retryLabel}>Try again</Text>
          </Pressable>
        </View>
      </DetailSection>
    );
  }

  return (
    <DetailSection title="About">
      <FigureRow label="Exchange" value={formatText(details?.exchange)} />
      <FigureRow label="Sector" value={formatText(details?.sector)} />
      {details?.description ? (
        <Text style={[styles.description, styles.descriptionRow]}>{details.description}</Text>
      ) : null}
    </DetailSection>
  );
};

const styles = StyleSheet.create({
  description: {
    ...typographyTokens.body,
    lineHeight: 20,
    color: colorTokens.textSecondary,
  },
  descriptionRow: {
    paddingVertical: spacingTokens.medium,
  },
  error: {
    alignItems: 'center',
    paddingTop: spacingTokens.large,
    paddingBottom: spacingTokens.small,
  },
  retryButton: {
    padding: spacingTokens.medium,
  },
  retryLabel: {
    ...typographyTokens.rowTitle,
    color: colorTokens.brandPrimary,
  },
});
