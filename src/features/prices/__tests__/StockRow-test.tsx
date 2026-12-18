import { act, render, screen } from '@testing-library/react-native';
import { Profiler } from 'react';
import { Provider } from 'react-redux';

import { selectIsOnWatchlist } from '@/features/watchlist/selectors';
import { watchlistToggled } from '@/features/watchlist/watchlistSlice';
import { createStore } from '@/store/store';
import { createStock } from '@/testUtils/createStock';

import { pricesUpdated, snapshotReceived } from '../pricesSlice';
import { StockRow } from '../StockRow';

jest.mock('expo-router', () => ({
  Link: ({ children }: React.PropsWithChildren) => children,
}));

const apple = createStock({ symbol: 'AAPL', name: 'Apple', price: 250, previousClose: 200 });
const tesla = createStock({ symbol: 'TSLA', name: 'Tesla' });

const renderAppleRow = async () => {
  const store = createStore();
  store.dispatch(snapshotReceived([apple, tesla]));
  const onRender = jest.fn();

  await render(
    <Provider store={store}>
      <Profiler id="row" onRender={onRender}>
        <StockRow symbol="AAPL" selectIsOnWatchlist={selectIsOnWatchlist} />
      </Profiler>
    </Provider>,
  );
  onRender.mockClear();

  return { store, onRender };
};

describe('StockRow', () => {
  it('shows the name, ticker, price and change', async () => {
    await renderAppleRow();

    expect(screen.getByText('Apple')).toBeTruthy();
    expect(screen.getByText('AAPL')).toBeTruthy();
    expect(screen.getByText('$250.00')).toBeTruthy();
    expect(screen.getByText('25.00%')).toBeTruthy();
    expect(screen.getByLabelText('Apple, $250.00, up 25.00% today')).toBeTruthy();
  });

  it('updates when its own price changes', async () => {
    const { store, onRender } = await renderAppleRow();

    await act(async () => {
      store.dispatch(pricesUpdated([{ symbol: 'AAPL', price: 190 }]));
    });

    expect(screen.getByLabelText('Apple, $190.00, down 5.00% today')).toBeTruthy();
    expect(onRender).toHaveBeenCalled();
  });

  it('says when the stock is on the watchlist', async () => {
    const { store } = await renderAppleRow();

    await act(async () => {
      store.dispatch(watchlistToggled('AAPL'));
    });

    expect(
      screen.getByLabelText('Apple, $250.00, up 25.00% today, on your watchlist'),
    ).toBeTruthy();
  });

  it('does not re-render when another stock changes', async () => {
    const { store, onRender } = await renderAppleRow();

    await act(async () => {
      store.dispatch(pricesUpdated([{ symbol: 'TSLA', price: 300 }]));
      store.dispatch(watchlistToggled('TSLA'));
    });

    expect(onRender).not.toHaveBeenCalled();
  });
});
