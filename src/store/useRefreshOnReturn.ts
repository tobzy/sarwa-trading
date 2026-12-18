import { focusManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

/**
 * Tells TanStack Query when the app is on screen, so old charts refresh when the user comes back.
 * Browsers already do this by themselves.
 */
export const useRefreshOnReturn = (): void => {
  useEffect(() => {
    if (Platform.OS === 'web') return;

    const subscription = AppState.addEventListener('change', (appState) => {
      focusManager.setFocused(appState === 'active');
    });
    return () => subscription.remove();
  }, []);
};
