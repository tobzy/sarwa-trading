import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { usePriceFeed } from '@/features/prices/usePriceFeed';
import { useSavedWatchlist } from '@/features/watchlist/useSavedWatchlist';
import { queryClient } from '@/store/queryClient';
import { store } from '@/store/store';
import { useRefreshOnReturn } from '@/store/useRefreshOnReturn';
import { colorTokens } from '@/theme/tokens';

const AppNavigator = () => {
  usePriceFeed();
  useSavedWatchlist();
  useRefreshOnReturn();

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          // Every screen draws its own green header.
          headerShown: false,
          contentStyle: { backgroundColor: colorTokens.screenBackground },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="stock/[symbol]" />
      </Stack>
    </>
  );
};

const RootLayout = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppNavigator />
      </QueryClientProvider>
    </Provider>
  );
};

/** Shown in place of the app when a screen fails to render. */
export { AppError as ErrorBoundary } from '@/components/AppError';

export default RootLayout;
