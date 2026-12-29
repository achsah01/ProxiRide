import { randomInt } from 'node:crypto';

import {
  calculateRouteDistanceMeters,
  findClosestPointOnRoute,
} from './routeMatchingService';
import type { RoutePoint } from './googleRoutesService';

export const TRIP_RULES = {
  // Passengers may cancel until this long before departure.
  cancellationCutoffMs: 10 * 60_000,
  // Drivers may verify an OTP (start the journey) this long before departure.
  startWindowMs: 30 * 60_000,
  maxOtpAttempts: 5,
  maxSeatsPerRide: 8,
  // A chosen public-transport stop must be this close to the driver's road.
  maxStopOffsetMeters: 300,
  // The passenger's own destination uses the same limit as route matching.
  maxDestinationOffsetMeters: 500,
};

export const canPassengerCancel = (departureTime: Date, now = new Date()) =>
  departureTime.getTime() - now.getTime() >= TRIP_RULES.cancellationCutoffMs;

export const canDriverStart = (departureTime: Date, now = new Date()) =>
  departureTime.getTime() - now.getTime() <= TRIP_RULES.startWindowMs;

export const generateOtp = () => String(randomInt(0, 10_000)).padStart(4, '0');

// Indian mobile numbers only; returns +91XXXXXXXXXX or null.
export const normalizeIndianMobile = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const match = value.replace(/[\s-]/g, '').match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return match ? `+91${match[1]}` : null;
};

// The driver's per-seat fare covers her whole route. A passenger pays the share
// of that route she actually travels.
export const calculateProportionalFare = (
  farePerSeat: number,
  travelledMeters: number,
  rideMeters: number,
  seats = 1,
): number => {
  if (rideMeters <= 0) return farePerSeat * seats;
  const share = Math.min(1, Math.max(0, travelledMeters / rideMeters));
  return Math.max(1, Math.round(farePerSeat * share)) * seats;
};

// Distance along the driver's road from the passenger's pickup to a drop-off.
// Returns null when the drop-off is off the route or behind the pickup.
export const measureTrip = (
  pickup: RoutePoint,
  dropoff: RoutePoint,
  driverRoute: RoutePoint[],
  maxOffsetMeters: number,
): { travelledMeters: number; rideMeters: number } | null => {
  const start = findClosestPointOnRoute(pickup, driverRoute);
  const end = findClosestPointOnRoute(dropoff, driverRoute);

  if (!start || !end || end.distanceFromRouteMeters > maxOffsetMeters) {
    return null;
  }

  const travelledMeters =
    end.distanceAlongRouteMeters - start.distanceAlongRouteMeters;

  if (travelledMeters <= 1) return null;

  return {
    travelledMeters: Math.round(travelledMeters),
    rideMeters: Math.round(calculateRouteDistanceMeters(driverRoute)),
  };
};
