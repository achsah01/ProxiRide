import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateProportionalFare,
  canDriverStart,
  canPassengerCancel,
  generateOtp,
  measureTrip,
  normalizeIndianMobile,
} from './tripRules';

const route = [{ lat: 13, lng: 80 }, { lat: 13, lng: 80.04 }];
const at = (lng: number, lat = 13) => ({ lat, lng });
const minutesFrom = (now: Date, minutes: number) =>
  new Date(now.getTime() + minutes * 60_000);

describe('proportional fare', () => {
  it('charges the share of the route travelled', () => {
    assert.equal(calculateProportionalFare(100, 5000, 10000), 50);
    assert.equal(calculateProportionalFare(100, 5000, 10000, 2), 100);
  });

  it('never exceeds the full fare or drops below one rupee', () => {
    assert.equal(calculateProportionalFare(100, 12000, 10000), 100);
    assert.equal(calculateProportionalFare(100, 1, 10000), 1);
  });

  it('measures distance along the driver route', () => {
    const trip = measureTrip(at(80), at(80.01), route, 300)!;
    assert.equal(calculateProportionalFare(100, trip.travelledMeters, trip.rideMeters), 25);
  });

  it('rejects drop-offs off the route or behind the pickup', () => {
    assert.equal(measureTrip(at(80), at(80.01, 13.01), route, 300), null);
    assert.equal(measureTrip(at(80.02), at(80.01), route, 300), null);
  });
});

describe('time limits', () => {
  const now = new Date('2026-12-28T09:00:00Z');

  it('allows cancellation only until 10 minutes before departure', () => {
    assert.equal(canPassengerCancel(minutesFrom(now, 10), now), true);
    assert.equal(canPassengerCancel(minutesFrom(now, 9), now), false);
    assert.equal(canPassengerCancel(minutesFrom(now, -5), now), false);
  });

  it('opens OTP entry 30 minutes before departure', () => {
    assert.equal(canDriverStart(minutesFrom(now, 31), now), false);
    assert.equal(canDriverStart(minutesFrom(now, 30), now), true);
  });
});

describe('OTP and phone', () => {
  it('generates four digits', () => {
    for (let i = 0; i < 200; i++) assert.match(generateOtp(), /^\d{4}$/);
  });

  it('accepts Indian mobile numbers only', () => {
    assert.equal(normalizeIndianMobile('98765 43210'), '+919876543210');
    assert.equal(normalizeIndianMobile('+91-9876543210'), '+919876543210');
    assert.equal(normalizeIndianMobile('12345'), null);
    assert.equal(normalizeIndianMobile(undefined), null);
  });
});
