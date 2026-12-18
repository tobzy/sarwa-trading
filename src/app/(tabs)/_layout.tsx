import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { colorTokens } from '@/theme/tokens';

const TAB_ICON_SIZE = 24;

const TabLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colorTokens.brandPrimary,
        tabBarInactiveTintColor: colorTokens.textSecondary,
        tabBarStyle: {
          backgroundColor: colorTokens.cardBackground,
          borderTopColor: colorTokens.divider,
        },
        // Each tab draws its own green header.
        headerShown: false,
        sceneStyle: { backgroundColor: colorTokens.screenBackground },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Stocks',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'chart.line.uptrend.xyaxis',
                android: 'trending_up',
                web: 'trending_up',
              }}
              tintColor={color}
              size={TAB_ICON_SIZE}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: 'Watchlist',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'star', android: 'star', web: 'star' }}
              tintColor={color}
              size={TAB_ICON_SIZE}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
