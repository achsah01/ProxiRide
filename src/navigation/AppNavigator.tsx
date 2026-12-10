import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';

import WelcomeScreen from '../features/auth/screens/WelcomeScreen';
import PassengerHomeScreen from '../features/passenger/screens/PassengerHomeScreen';
import DriverHomeScreen from '../features/driver/screens/DriverHomeScreen';

import RideResultsScreen from '../features/passenger/screens/RideResultsScreen';
import RideDetailsScreen from '../features/passenger/screens/RideDetailsScreen';
import BookingConfirmationScreen from '../features/passenger/screens/BookingConfirmationScreen';

import DriverRegistrationScreen from '../features/driver/screens/DriverRegistrationScreen';
import DriverEmailVerificationScreen from '../features/driver/screens/DriverEmailVerificationScreen';
import DriverVerificationScreen from '../features/driver/screens/DriverVerificationScreen';
import OfferRideScreen from '../features/driver/screens/OfferRideScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => (
  <Stack.Navigator
    initialRouteName="Welcome"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Welcome" component={WelcomeScreen} />

    <Stack.Screen name="PassengerHome" component={PassengerHomeScreen} />
    <Stack.Screen name="DriverHome" component={DriverHomeScreen} />

    <Stack.Screen name="RideResults" component={RideResultsScreen} />
    <Stack.Screen name="RideDetails" component={RideDetailsScreen} />
    <Stack.Screen
      name="BookingConfirmation"
      component={BookingConfirmationScreen}
    />

    <Stack.Screen
      name="DriverRegister"
      component={DriverRegistrationScreen}
    />
    <Stack.Screen
      name="DriverEmailVerification"
      component={DriverEmailVerificationScreen}
    />
    <Stack.Screen
      name="DriverVerification"
      component={DriverVerificationScreen}
    />
    <Stack.Screen name="OfferRide" component={OfferRideScreen} />
  </Stack.Navigator>
);

export default AppNavigator;