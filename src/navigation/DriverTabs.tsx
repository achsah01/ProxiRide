import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { DriverTabParamList } from './types';
import DriverHomeScreen from '../features/driver/screens/DriverHomeScreen';
import DriverManageRidesScreen from '../features/driver/screens/DriverManageRidesScreen';
import DriverRideRequestsScreen from '../features/driver/screens/DriverRideRequestsScreen';
import DriverProfileScreen from '../features/driver/screens/DriverProfileScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator<DriverTabParamList>();

const DriverTabs = () => (
  <Tab.Navigator
    initialRouteName="Dashboard"
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.secondaryText,
      tabBarStyle: { height: 64, paddingTop: 7, paddingBottom: 7, backgroundColor: colors.white, borderTopColor: colors.border },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
    }}
  >
    <Tab.Screen name="Dashboard" component={DriverHomeScreen} options={{ title: 'Dashboard', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>⌂</Text> }} />
    <Tab.Screen name="MyRides" component={DriverManageRidesScreen} options={{ title: 'My Rides', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>▣</Text> }} />
    <Tab.Screen name="Requests" component={DriverRideRequestsScreen} options={{ title: 'Requests', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>⇄</Text> }} />
    <Tab.Screen name="Profile" component={DriverProfileScreen} options={{ title: 'Profile', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>◉</Text> }} />
  </Tab.Navigator>
);

export default DriverTabs;
