import type { NavigatorScreenParams } from '@react-navigation/native';
import type { MatchingRide } from '../services/api/rideApi';

export type PassengerTabParamList = {
  Search: undefined;
  MyRides: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type DriverTabParamList = {
  Dashboard: undefined;
  MyRides: undefined;
  Requests: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  Auth: { role: 'passenger' | 'driver' };
  PassengerTabs: NavigatorScreenParams<PassengerTabParamList> | undefined;
  DriverTabs: NavigatorScreenParams<DriverTabParamList> | undefined;

  RideResults: { pickup: string; drop: string };
  RideDetails: { ride: MatchingRide; pickup: string; drop: string };
  TripChat: { bookingId: string; title: string };

  OfferRide: undefined;
  DriverTripHistory: undefined;
  DriverIncidentReport: undefined;
  DriverRegister: undefined;
  DriverEmailVerification: { email: string };
  DriverVerification: undefined;
};
