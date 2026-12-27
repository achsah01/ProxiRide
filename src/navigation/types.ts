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
  PassengerTabs: undefined;
  DriverTabs: undefined;

  // Existing demo screens retained in the root stack.
  PassengerBookings: undefined;
  PassengerNotifications: undefined;
  PassengerProfile: undefined;
  DriverProfile: undefined;
  DriverRideRequests: undefined;
  DriverManageRides: undefined;
  DriverTripHistory: undefined;
  DriverIncidentReport: undefined;

  RideResults: { pickup: string; drop: string; departureTime?: string };
  RideDetails: { ride: MatchingRide };
  BookingConfirmation: { ride: MatchingRide };

  DriverRegister: undefined;
  DriverEmailVerification: { email: string };
  DriverVerification: undefined;
  OfferRide: undefined;
};
