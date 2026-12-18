import { fireEvent, render, screen } from '@testing-library/react-native';

import { StockIcon } from '../StockIcon';

const LOGO_URL = 'http://server/logos/AAPL.png?v=1';

describe('StockIcon', () => {
  it('shows only the first letter when the stock has no logo', async () => {
    await render(<StockIcon name="Apple" />);

    expect(screen.getByText('A')).toBeTruthy();
    expect(screen.queryByTestId('stock-logo')).toBeNull();
  });

  it('loads the logo over the letter', async () => {
    await render(<StockIcon name="Apple" logoUrl={LOGO_URL} />);

    expect(JSON.stringify(screen.getByTestId('stock-logo').props.source)).toContain(LOGO_URL);
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('goes back to the letter when the logo fails, then tries a new address', async () => {
    const { rerender } = await render(<StockIcon name="Apple" logoUrl={LOGO_URL} />);

    await fireEvent(screen.getByTestId('stock-logo'), 'error', { nativeEvent: { error: '404' } });
    expect(screen.queryByTestId('stock-logo')).toBeNull();
    expect(screen.getByText('A')).toBeTruthy();

    await rerender(<StockIcon name="Apple" logoUrl="http://server/logos/AAPL.png?v=2" />);
    expect(screen.getByTestId('stock-logo')).toBeTruthy();
  });
});
