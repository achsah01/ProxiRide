import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { PassengerTabParamList } from './types';
import PassengerHomeScreen from '../features/passenger/screens/PassengerHomeScreen';
import PassengerBookingsScreen from '../features/passenger/screens/PassengerBookingsScreen';
import PassengerNotificationsScreen from '../features/passenger/screens/PassengerNotificationsScreen';
import PassengerProfileScreen from '../features/passenger/screens/PassengerProfileScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator<PassengerTabParamList>();

const PassengerTabs = () => (
  <Tab.Navigator
    initialRouteName="Search"
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.secondaryText,
      tabBarStyle: { height: 64, paddingTop: 7, paddingBottom: 7, backgroundColor: colors.white, borderTopColor: colors.border },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
    }}
  >
    <Tab.Screen name="Search" component={PassengerHomeScreen} options={{ title: 'Search Rides', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>⌕</Text> }} />
    <Tab.Screen name="MyRides" component={PassengerBookingsScreen} options={{ title: 'My Rides', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>▣</Text> }} />
    <Tab.Screen name="Notifications" component={PassengerNotificationsScreen} options={{ title: 'Notifications', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>♧</Text> }} />
    <Tab.Screen name="Profile" component={PassengerProfileScreen} options={{ title: 'Profile', tabBarIcon: ({ focused }) => <Text style={{fontSize: focused ? 20 : 18}}>◉</Text> }} />
  </Tab.Navigator>
);

export default PassengerTabs;
