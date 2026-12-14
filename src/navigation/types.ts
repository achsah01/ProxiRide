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
  DriverHome: undefined;
  DriverProfile: undefined;
  DriverRideRequests: undefined;
  DriverManageRides: undefined;
  DriverTripHistory: undefined;
  DriverIncidentReport: undefined;

  RideResults: { pickup: string; drop: string };
  RideDetails: { rideId: string };
  BookingConfirmation: { rideId: string };

  DriverRegister: undefined;
  DriverEmailVerification: { email: string };
  DriverVerification: undefined;
  OfferRide: undefined;
};
