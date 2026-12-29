
import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PassengerTabParamList } from './types';
import PassengerHomeScreen from '../features/passenger/screens/PassengerHomeScreen';
import PassengerBookingsScreen from '../features/passenger/screens/PassengerBookingsScreen';
import PassengerNotificationsScreen from '../features/passenger/screens/PassengerNotificationsScreen';
import PassengerProfileScreen from '../features/passenger/screens/PassengerProfileScreen';
import colors from '../theme/colors';
import RideCompletionPrompt from '../components/trip/RideCompletionPrompt';

const Tab = createBottomTabNavigator<PassengerTabParamList>();

type IconProps = { glyph: string; focused: boolean };

const TabIcon = ({ glyph, focused }: IconProps) => (
  <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
    <Text style={[styles.icon, focused && styles.iconActive]}>{glyph}</Text>
  </View>
);

const PassengerTabs = () => {
  const insets = useSafeAreaInsets();

  return (
    <>
    <RideCompletionPrompt />
    <Tab.Navigator
      initialRouteName="Search"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarHideOnKeyboard: true,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 58 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Search"
        component={PassengerHomeScreen}
        options={{
          title: 'Search',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="⌕" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="MyRides"
        component={PassengerBookingsScreen}
        options={{
          title: 'My Rides',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="▤" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Notifications"
        component={PassengerNotificationsScreen}
        options={{
          title: 'Updates',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="!" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={PassengerProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="●" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
    </>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    paddingTop: 6,
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    elevation: 10,
  },
  tabItem: {
    paddingVertical: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  iconWrap: {
    width: 29,
    height: 25,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: '#FCE5EE',
  },
  icon: {
    color: colors.secondaryText,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 24,
  },
  iconActive: {
    color: colors.primaryDark,
  },
});

export default PassengerTabs;
