
import { apiRequest } from './apiClient';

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
  bookingCount: number;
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
