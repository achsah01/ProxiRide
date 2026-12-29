import { apiRequest } from './apiClient';

export type BookingDecision = 'ACCEPT' | 'REJECT';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'IN_PROGRESS'
  | 'CANCELLED'
  | 'COMPLETED';

export type Dropoff = { name: string; lat: number; lng: number };

export type ApiBooking = {
  id: string;
  rideId: string;
  passengerId: string;
  seats: number;
  status: BookingStatus;
  createdAt: string;
  passengerPickup: string | null;
  requestedDrop: string | null;
  proposedDropoff: string | null;
  proposedDropoffLat: number | null;
  proposedDropoffLng: number | null;
  approvedDropoff: string | null;
  passengerDistanceMeters: number | null;
  rideDistanceMeters: number | null;
  passengerFare: number | null;
  matchScore: number | null;
  passengerPhone: string | null;
  cancelledBy: 'RIDER' | 'DRIVER' | 'SYSTEM' | null;
  cancelReason: string | null;
  paymentAcknowledgedAt: string | null;
  chatOpen: boolean;
};

type RideSummary = {
  pickup: string;
  drop: string;
  departureTime: string;
  farePerSeat: number;
  status: string;
};

export type PassengerBooking = ApiBooking & {
  otp: string | null;
  canCancel: boolean;
  ride: RideSummary & { driver: { displayName: string } };
};

export type DriverBooking = ApiBooking & {
  passenger: { id?: string; displayName: string };
  ride: RideSummary & { id: string };
};

export type TimelineEvent = {
  id: string;
  bookingId: string;
  senderRole: 'RIDER' | 'DRIVER' | 'SYSTEM';
  senderId: string | null;
  type: 'CHAT_MESSAGE' | 'QUICK_STATUS' | 'STATE_CHANGE';
  content: string;
  createdAt: string;
};

const at = (bookingId: string, action: string) =>
  `/api/bookings/${encodeURIComponent(bookingId)}/${action}`;

const patch = (bookingId: string, action: string, body: object) =>
  apiRequest<{ success: boolean; message?: string }>(at(bookingId, action), {
    method: 'PATCH',
    body,
  });

export const createBooking = (input: {
  rideId: string;
  passengerId: string;
  pickup: string;
  drop: string;
  phone: string;
  dropoff?: Dropoff;
}) =>
  apiRequest<{ booking: ApiBooking }>('/api/bookings', {
    method: 'POST',
    body: input,
  });

export const getPassengerBookings = async (passengerId: string) =>
  (
    await apiRequest<{ bookings: PassengerBooking[] }>(
      `/api/bookings/passenger/${encodeURIComponent(passengerId)}`,
    )
  ).bookings;

export const getDriverBookings = async (driverId: string) =>
  (
    await apiRequest<{ bookings: DriverBooking[] }>(
      `/api/bookings/driver/${encodeURIComponent(driverId)}`,
    )
  ).bookings;

export const decideBooking = (id: string, driverId: string, decision: BookingDecision) =>
  patch(id, 'decision', { driverId, decision });

export const startTrip = (id: string, driverId: string, otp: string) =>
  patch(id, 'start', { driverId, otp });

export const endTrip = (id: string, driverId: string) =>
  patch(id, 'end', { driverId });

export const cancelBooking = (id: string, actorId: string, reason: string) =>
  patch(id, 'cancel', { actorId, reason });

export const acknowledgePayment = (id: string, passengerId: string) =>
  patch(id, 'acknowledge-payment', { passengerId });

export const getTimeline = (id: string, userId: string) =>
  apiRequest<{ chatOpen: boolean; events: TimelineEvent[] }>(
    `${at(id, 'timeline')}?userId=${encodeURIComponent(userId)}`,
  );

export const sendMessage = (
  id: string,
  userId: string,
  type: 'CHAT_MESSAGE' | 'QUICK_STATUS',
  content: string,
) =>
  apiRequest(at(id, 'messages'), {
    method: 'POST',
    body: { userId, type, content },
  });

export const getUpdates = async (userId: string) =>
  (
    await apiRequest<{ events: TimelineEvent[] }>(
      `/api/bookings/updates/${encodeURIComponent(userId)}`,
    )
  ).events;
