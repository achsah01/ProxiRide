
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';

import WelcomeScreen from '../features/auth/screens/WelcomeScreen';
import AuthScreen from '../features/auth/screens/AuthScreen';

import PassengerHomeScreen from '../features/passenger/screens/PassengerHomeScreen';
import DriverHomeScreen from '../features/driver/screens/DriverHomeScreen';

import RideResultsScreen from '../features/passenger/screens/RideResultsScreen';
import RideDetailsScreen from '../features/passenger/screens/RideDetailsScreen';
import BookingConfirmationScreen from '../features/passenger/screens/BookingConfirmationScreen';

import DriverRegistrationScreen from '../features/driver/screens/DriverRegistrationScreen';
import DriverEmailVerificationScreen from '../features/driver/screens/DriverEmailVerificationScreen';
import DriverVerificationScreen from '../features/driver/screens/DriverVerificationScreen';
import OfferRideScreen from '../features/driver/screens/OfferRideScreen';

import PassengerBookingsScreen from '../features/passenger/screens/PassengerBookingsScreen';
import PassengerNotificationsScreen from '../features/passenger/screens/PassengerNotificationsScreen';
import PassengerProfileScreen from '../features/passenger/screens/PassengerProfileScreen';

import DriverRideRequestsScreen from '../features/driver/screens/DriverRideRequestsScreen';
import DriverManageRidesScreen from '../features/driver/screens/DriverManageRidesScreen';

import DriverTripHistoryScreen from '../features/driver/screens/DriverTripHistoryScreen';
import DriverProfileScreen from '../features/driver/screens/DriverProfileScreen';
import DriverIncidentReportScreen from '../features/driver/screens/DriverIncidentReportScreen';
const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />

      <Stack.Screen name="Auth" component={AuthScreen} />

      <Stack.Screen name="PassengerHome" component={PassengerHomeScreen} />
      <Stack.Screen
  name="PassengerBookings"
  component={PassengerBookingsScreen}
/>

<Stack.Screen
  name="PassengerNotifications"
  component={PassengerNotificationsScreen}
/>

<Stack.Screen
  name="PassengerProfile"
  component={PassengerProfileScreen}
/>

      <Stack.Screen name="DriverHome" component={DriverHomeScreen} />
      <Stack.Screen
  name="DriverRideRequests"
  component={DriverRideRequestsScreen}
/>

<Stack.Screen
  name="DriverManageRides"
  component={DriverManageRidesScreen}
/>
      <Stack.Screen
  name="DriverTripHistory"
  component={DriverTripHistoryScreen}
/><Stack.Screen
  name="DriverIncidentReport"
  component={DriverIncidentReportScreen}
/>
<Stack.Screen
  name="DriverProfile"
  component={DriverProfileScreen}
/>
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
};

export default AppNavigator;
