export type RootStackParamList = {
  Welcome: undefined;
  PassengerHome: undefined;
  DriverHome: undefined;

  RideResults: { pickup: string; drop: string };
  RideDetails: { rideId: string };
  BookingConfirmation: { rideId: string };

  DriverRegister: undefined;
  DriverEmailVerification: { email: string };
  DriverVerification: undefined;
  OfferRide: undefined;
};