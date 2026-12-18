import { render, screen } from '@testing-library/react-native';

import { colorTokens, typographyTokens } from '@/theme/tokens';

import { ChangeLabel } from '../ChangeLabel';

const renderLabel = (accessibilityLabel?: string) => {
  return render(
    <ChangeLabel
      direction="down"
      color={colorTokens.priceDown}
      text="1.25%"
      textStyle={typographyTokens.badge}
      accessibilityLabel={accessibilityLabel}
    />,
  );
};

describe('ChangeLabel', () => {
  it('shows the figure in the color it was given', async () => {
    await renderLabel();

    expect(screen.getByText('1.25%')).toHaveStyle({ color: colorTokens.priceDown });
  });

  it('is read as one item when it has its own label', async () => {
    await renderLabel('down 1.25%');

    expect(screen.getByLabelText('down 1.25%')).toBeTruthy();
  });

  it('is left to the row around it when it has no label', async () => {
    await renderLabel();

    expect(screen.queryByLabelText('down 1.25%')).toBeNull();
  });
});
