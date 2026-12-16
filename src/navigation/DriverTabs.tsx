import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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

const dashboardTabIcon = ({ focused }: { focused: boolean }) => <TabIcon glyph="⌂" focused={focused} />;
const ridesTabIcon = ({ focused }: { focused: boolean }) => <TabIcon glyph="▤" focused={focused} />;
const requestsTabIcon = ({ focused }: { focused: boolean }) => <TabIcon glyph="↔" focused={focused} />;
const profileTabIcon = ({ focused }: { focused: boolean }) => <TabIcon glyph="●" focused={focused} />;
const DriverTabs = () => (
  <Tab.Navigator
    initialRouteName="Dashboard"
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
    <Tab.Screen name="Dashboard" component={DriverHomeScreen} options={{
      title: 'Dashboard',
      tabBarAccessibilityLabel: 'Dashboard tab',
      tabBarIcon: dashboardTabIcon,
    }} />
    <Tab.Screen name="MyRides" component={DriverManageRidesScreen} options={{
      title: 'My Rides',
      tabBarAccessibilityLabel: 'My rides tab',
      tabBarIcon: ridesTabIcon,
    }} />
    <Tab.Screen name="Requests" component={DriverRideRequestsScreen} options={{
      title: 'Requests',
      tabBarAccessibilityLabel: 'Requests tab',
      tabBarIcon: requestsTabIcon,
    }} />
    <Tab.Screen name="Profile" component={DriverProfileScreen} options={{
      title: 'Profile',
      tabBarAccessibilityLabel: 'Profile tab',
      tabBarIcon: profileTabIcon,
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

export default DriverTabs;
