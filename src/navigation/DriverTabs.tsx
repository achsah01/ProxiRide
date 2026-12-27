
import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { DriverTabParamList } from './types';
import DriverHomeScreen from '../features/driver/screens/DriverHomeScreen';
import DriverManageRidesScreen from '../features/driver/screens/DriverManageRidesScreen';
import DriverRideRequestsScreen from '../features/driver/screens/DriverRideRequestsScreen';
import DriverProfileScreen from '../features/driver/screens/DriverProfileScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator<DriverTabParamList>();

type IconProps = { glyph: string; focused: boolean };

const TabIcon = ({ glyph, focused }: IconProps) => (
  <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
    <Text style={[styles.icon, focused && styles.iconActive]}>{glyph}</Text>
  </View>
);

const DriverTabs = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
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
        name="Dashboard"
        component={DriverHomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="⌂" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="MyRides"
        component={DriverManageRidesScreen}
        options={{
          title: 'My Rides',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="▤" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Requests"
        component={DriverRideRequestsScreen}
        options={{
          title: 'Requests',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="↔" focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={DriverProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="●" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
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

export default DriverTabs;
