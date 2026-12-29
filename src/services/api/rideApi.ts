
import { apiRequest } from './apiClient';
import type { DriverBooking } from './bookingApi';

export type ApiRide = {
  id: string;
  driverId: string;
  pickup: string;
  drop: string;
  departureTime: string;
  farePerSeat: number;
  totalSeats: number;
  availableSeats: number;
  status: string;
  driver?: {
    id: string;
    displayName: string;
    email: string;
  };
};

type GetRidesResponse = {
  success: boolean;
  rides: ApiRide[];
};

export type CreateRideInput = {
  driverId: string;
  pickup: string;
  drop: string;
  departureTime: string;
  farePerSeat: number;
  totalSeats: number;
};

type CreateRideResponse = {
  success: boolean;
  message: string;
  ride: ApiRide;
};

export async function createRide(
  rideData: CreateRideInput,
): Promise<CreateRideResponse> {
  return apiRequest<CreateRideResponse>('/api/rides', {
    method: 'POST',
    body: rideData,
  });
}


export type DriverRideHistoryItem = {
  id: string;
  pickup: string;
  drop: string;
  departureTime: string;
  farePerSeat: number;
  totalSeats: number;
  availableSeats: number;
  status: 'COMPLETED' | 'CANCELLED';
  passengers: {
    id: string;
    name: string;
    dropoff: string | null;
    distanceMeters: number | null;
    fare: number | null;
  }[];
  totalFare: number;
};

type DriverRideHistoryResponse = {
  success: boolean;
  rides: DriverRideHistoryItem[];
};

export async function getDriverRideHistory(
  driverId: string,
): Promise<DriverRideHistoryItem[]> {
  const response = await apiRequest<DriverRideHistoryResponse>(
    `/api/rides/driver/${encodeURIComponent(driverId)}/history`,
  );

  return response.rides;
}

export async function getRides(): Promise<ApiRide[]> {
  const response = await apiRequest<GetRidesResponse>('/api/rides');
  return response.rides;


}

export type RideMatchDetails = {
  score: number;
  sharedDistanceMeters: number;
  passengerRouteDistanceMeters: number;
  overlapRatio: number;
  pickupDistanceMeters: number;
  destinationDistanceMeters: number;
  driverRouteRemainingMeters: number;
  sharedSectionStartPassengerMeters: number;
  sharedSectionEndPassengerMeters: number;
  sharedSectionStartDriverMeters: number;
  sharedSectionEndDriverMeters: number;
};

export type MatchingRide = ApiRide & {
  driver: {
    id: string;
    displayName: string;
    email: string;
  };
  match: RideMatchDetails;
  estimatedFare: number;
  travelledMeters: number;
  rideMeters: number;
};

export type PassengerRouteDetails = {
  pickup: string;
  drop: string;
  distanceMeters: number;
  durationSeconds: number;
};

type SearchMatchingRidesResponse = {
  success: boolean;
  message: string;
  passengerRoute: PassengerRouteDetails;
  totalMatches: number;
  matches: MatchingRide[];
};

export async function searchMatchingRides(
  pickup: string,
  drop: string,
): Promise<SearchMatchingRidesResponse> {
  return apiRequest<SearchMatchingRidesResponse>(
    '/api/rides/search-overlap',
    {
      method: 'POST',
      body: {
        pickup: pickup.trim(),
        drop: drop.trim(),
      },
    },
  );
}

export type ActiveRide = ApiRide & {
  canStart: boolean;
  pendingCount: number;
  passengers: DriverBooking[];
};

export const getActiveRides = async (driverId: string) =>
  (
    await apiRequest<{ rides: ActiveRide[] }>(
      `/api/rides/driver/${encodeURIComponent(driverId)}/active`,
    )
  ).rides;

export const cancelRide = (rideId: string, driverId: string) =>
  apiRequest(`/api/rides/${encodeURIComponent(rideId)}/cancel`, {
    method: 'PATCH',
    body: { driverId },
  });

export type DropoffOption = {
  id?: string;
  name: string;
  address?: string;
  location?: { lat: number; lng: number };
  distanceMeters: number;
  rideMeters: number;
  fare: number;
};

export const getDropoffOptions = (rideId: string, pickup: string, drop: string) =>
  apiRequest<{
    destinationOption: DropoffOption;
    recommendations: DropoffOption[];
    recommendationsError: string | null;
  }>(`/api/rides/dropoff-recommendations/${encodeURIComponent(rideId)}`, {
    method: 'POST',
    body: { pickup, drop },
  });
