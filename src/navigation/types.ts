
export type RootStackParamList = {
  Welcome: undefined;

  Auth: {
    role: 'passenger' | 'driver';
  };

  // Passenger routes
  PassengerHome: undefined;
  PassengerBookings: undefined;
  PassengerNotifications: undefined;
  PassengerProfile: undefined;

  // Driver routes
  DriverHome: undefined;
  DriverProfile: undefined;
  DriverRideRequests: undefined;
  DriverManageRides: undefined;
  DriverTripHistory: undefined;
  DriverIncidentReport: undefined;

  // Ride routes
  RideResults: {
    pickup: string;
    drop: string;
  };

  RideDetails: {
    rideId: string;
  };

  BookingConfirmation: {
    rideId: string;
  };

  // Driver registration and verification
  DriverRegister: undefined;

  DriverEmailVerification: {
    email: string;
  };

  DriverVerification: undefined;

  // Offer a ride
  OfferRide: undefined;
};
