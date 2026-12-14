import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { PassengerTabParamList } from './types';
import PassengerHomeScreen from '../features/passenger/screens/PassengerHomeScreen';
import PassengerBookingsScreen from '../features/passenger/screens/PassengerBookingsScreen';
import PassengerNotificationsScreen from '../features/passenger/screens/PassengerNotificationsScreen';
import PassengerProfileScreen from '../features/passenger/screens/PassengerProfileScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator<PassengerTabParamList>();

type IconProps = { glyph: string; focused: boolean };
const TabIcon = ({ glyph, focused }: IconProps) => (
  <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
    <Text style={[styles.icon, focused && styles.iconActive]}>{glyph}</Text>
  </View>
);

const PassengerTabs = () => (
  <Tab.Navigator
    initialRouteName="Search"
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.secondaryText,
      tabBarHideOnKeyboard: true,
      tabBarStyle: styles.tabBar,
      tabBarItemStyle: styles.tabItem,
      tabBarLabelStyle: styles.tabLabel,
    }}
  >
    <Tab.Screen name="Search" component={PassengerHomeScreen} options={{
      title: 'Search Rides',
      tabBarAccessibilityLabel: 'Search rides tab',
      tabBarIcon: ({ focused }) => <TabIcon glyph="⌕" focused={focused} />,
    }} />
    <Tab.Screen name="MyRides" component={PassengerBookingsScreen} options={{
      title: 'My Rides',
      tabBarAccessibilityLabel: 'My rides tab',
      tabBarIcon: ({ focused }) => <TabIcon glyph="▤" focused={focused} />,
    }} />
    <Tab.Screen name="Notifications" component={PassengerNotificationsScreen} options={{
      title: 'Notifications',
      tabBarAccessibilityLabel: 'Notifications tab',
      tabBarIcon: ({ focused }) => <TabIcon glyph="!" focused={focused} />,
    }} />
    <Tab.Screen name="Profile" component={PassengerProfileScreen} options={{
      title: 'Profile',
      tabBarAccessibilityLabel: 'Profile tab',
      tabBarIcon: ({ focused }) => <TabIcon glyph="●" focused={focused} />,
    }} />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    height: 68,
    paddingTop: 7,
    paddingBottom: 7,
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    elevation: 10,
  },
  tabItem: { paddingVertical: 1 },
  tabLabel: { fontSize: 10, fontWeight: '700' },
  iconWrap: {
    width: 29,
    height: 25,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: '#FCE5EE' },
  icon: { color: colors.secondaryText, fontSize: 21, fontWeight: '700', lineHeight: 24 },
  iconActive: { color: colors.primaryDark },
});

export default PassengerTabs;
