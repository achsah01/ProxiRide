import { canPassengerCancel } from './tripRules';
import { isChatOpen } from './bookingStateMachine';

type BookingRecord = {
  status: string;
  otp: string | null;
  otpAttempts: number;
  passengerPhone: string | null;
};

// The underscore variables below are dropped on purpose.
/* eslint-disable @typescript-eslint/no-unused-vars */

// What the passenger may see: her OTP from acceptance until it has been used.
export function toPassengerBooking<
  T extends BookingRecord & { ride: { departureTime: Date } },
>(booking: T, now = new Date()) {
  const { otp, otpAttempts: _attempts, ...safe } = booking;

  return {
    ...safe,
    otp: booking.status === 'ACCEPTED' ? otp : null,
    chatOpen: isChatOpen(booking.status),
    canCancel:
      (booking.status === 'PENDING' || booking.status === 'ACCEPTED') &&
      canPassengerCancel(booking.ride.departureTime, now),
  };
}

// What the driver may see. Never the OTP; the phone number only while the
// booking is accepted or running.
export function toDriverBooking<T extends BookingRecord>(booking: T) {
  const { otp: _otp, otpAttempts: _attempts, ...safe } = booking;
  return {
    ...safe,
    chatOpen: isChatOpen(booking.status),
    passengerPhone: isChatOpen(booking.status) ? booking.passengerPhone : null,
  };
}
