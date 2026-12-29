import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { toDriverBooking, toPassengerBooking } from './bookingView';

const now = new Date('2026-12-28T09:00:00Z');
const booking = {
  status: 'ACCEPTED',
  otp: '0427',
  otpAttempts: 0,
  passengerPhone: '+919876543210',
  ride: { departureTime: new Date('2026-12-28T09:20:00Z') },
};

describe('booking views', () => {
  it('never gives the driver the OTP', () => {
    assert.equal('otp' in toDriverBooking(booking), false);
  });

  it('shows the passenger her OTP only while accepted', () => {
    assert.equal(toPassengerBooking(booking, now).otp, '0427');
    assert.equal(toPassengerBooking({ ...booking, status: 'IN_PROGRESS' }, now).otp, null);
  });

  it('hides the phone number once the trip is over', () => {
    assert.equal(toDriverBooking({ ...booking, status: 'COMPLETED' }).passengerPhone, null);
  });
});
