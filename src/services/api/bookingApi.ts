
import { apiRequest } from './apiClient';

export type BookingDecision = 'ACCEPT' | 'REJECT';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export type ApiBooking = {
  id: string;
  rideId: string;
  passengerId: string;
  seats: number;
  status: BookingStatus;
  createdAt: string;
};

export type PassengerBooking = ApiBooking & {
  ride: {
    pickup: string;
    drop: string;
    departureTime: string;
    farePerSeat: number;
    status: string;
  };
};

export type DriverBooking = ApiBooking & {
  passenger: {
    id: string;
    displayName: string;
    email: string;
  };
  ride: {
    id: string;
    pickup: string;
    drop: string;
    departureTime: string;
    farePerSeat: number;
  };
};

type BookingResponse = {
  success: boolean;
  message: string;
  booking: ApiBooking | null;
};

type PassengerBookingsResponse = {
  success: boolean;
  bookings: PassengerBooking[];
};

type DriverBookingsResponse = {
  success: boolean;
  bookings: DriverBooking[];
};

export async function createBooking(
  rideId: string,
  passengerId: string,
  seats: number = 1,
): Promise<BookingResponse> {
  return apiRequest<BookingResponse>('/api/bookings', {
    method: 'POST',
    body: { rideId, passengerId, seats },
  });
}

export async function getPassengerBookings(
  passengerId: string,
): Promise<PassengerBooking[]> {
  const response = await apiRequest<PassengerBookingsResponse>(
    `/api/bookings/passenger/${encodeURIComponent(passengerId)}`,
  );

  return response.bookings;
}

export async function cancelBooking(
  bookingId: string,
  passengerId: string,
): Promise<BookingResponse> {
  return apiRequest<BookingResponse>(
    `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    {
      method: 'PATCH',
      body: { passengerId },
    },
  );
}

export async function getDriverBookings(
  driverId: string,
): Promise<DriverBooking[]> {
  const response = await apiRequest<DriverBookingsResponse>(
    `/api/bookings/driver/${encodeURIComponent(driverId)}`,
  );

  return response.bookings;
}

export async function decideBooking(
  bookingId: string,
  driverId: string,
  decision: BookingDecision,
): Promise<BookingResponse> {
  return apiRequest<BookingResponse>(
    `/api/bookings/${encodeURIComponent(bookingId)}/decision`,
    {
      method: 'PATCH',
      body: { driverId, decision },
    },
  );
}
