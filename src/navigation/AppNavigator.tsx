
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types';

import RideDetailsScreen from '../features/passenger/screens/RideDetailsScreen';
import WelcomeScreen from '../features/auth/screens/WelcomeScreen';
import AuthScreen from '../features/auth/screens/AuthScreen';
import PassengerTabs from './PassengerTabs';
import DriverTabs from './DriverTabs';

import RideResultsScreen from '../features/passenger/screens/RideResultsScreen';
import BookingConfirmationScreen from '../features/passenger/screens/BookingConfirmationScreen';
import OfferRideScreen from '../features/driver/screens/OfferRideScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => (
  <Stack.Navigator
    initialRouteName="Welcome"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Auth" component={AuthScreen} />

    <Stack.Screen name="PassengerTabs" component={PassengerTabs} />
    <Stack.Screen name="DriverTabs" component={DriverTabs} />

    <Stack.Screen name="RideResults" component={RideResultsScreen} />
    <Stack.Screen name="RideDetails" component={RideDetailsScreen} />
    <Stack.Screen
      name="BookingConfirmation"
      component={BookingConfirmationScreen}
    />

    <Stack.Screen name="OfferRide" component={OfferRideScreen} />
  </Stack.Navigator>
);

export default AppNavigator;
