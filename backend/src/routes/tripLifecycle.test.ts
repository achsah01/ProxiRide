/* eslint-disable no-bitwise -- encodes a test polyline */
// End-to-end trip test against a real database. Google is faked.
// Runs only when TEST_DATABASE_URL points at a migrated throwaway database.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

const databaseUrl = process.env.TEST_DATABASE_URL;

const encode = (points: [number, number][]) => {
  let previousLat = 0;
  let previousLng = 0;
  const chunk = (value: number) => {
    let v = value < 0 ? ~(value << 1) : value << 1;
    let out = '';
    while (v >= 0x20) {
      out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return out + String.fromCharCode(v + 63);
  };
  return points
    .map(([lat, lng]) => {
      const y = Math.round(lat * 1e5);
      const x = Math.round(lng * 1e5);
      const text = chunk(y - previousLat) + chunk(x - previousLng);
      previousLat = y;
      previousLng = x;
      return text;
    })
    .join('');
};

describe('trip lifecycle', { skip: !databaseUrl }, () => {
  let server: Server;
  let base = '';
  const realFetch = globalThis.fetch;
  const stamp = Date.now();
  const WCC = "Women's Christian College, Chennai";

  const call = async (method: string, path: string, body?: unknown) => {
    const response = await realFetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' || body === undefined ? body : JSON.stringify(body),
    });
    return { status: response.status, body: (await response.json()) as any };
  };

  const user = async (name: string, role: string) =>
    (await call('POST', '/api/users', {
      email: `${name}${stamp}@wcc.edu.in`,
      displayName: name,
      role,
    })).body.user.id as string;

  const publish = async (driverId: string, minutes: number) => {
    const result = await call('POST', '/api/rides', {
      driverId,
      pickup: WCC,
      drop: `Far end ${stamp}`,
      departureTime: new Date(Date.now() + minutes * 60_000).toISOString(),
      farePerSeat: 100,
      totalSeats: 2,
    });
    assert.equal(result.status, 201, result.body.message);
    return result.body.ride.id as string;
  };

  const request = (rideId: string, passengerId: string, extra: object = {}) =>
    call('POST', '/api/bookings', {
      rideId,
      passengerId,
      pickup: WCC,
      drop: `Halfway ${stamp}`,
      phone: '9876543210',
      ...extra,
    });

  before(async () => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.GOOGLE_ROUTES_API_KEY = 'test';
    delete process.env.GOOGLE_PLACES_API_KEY;
    globalThis.fetch = (async (url: any, init?: any) => {
      if (!String(url).includes('googleapis.com')) return realFetch(url, init);
      const { destination } = JSON.parse(init.body);
      const end = destination.address.startsWith('Halfway') ? 80.02 : 80.04;
      return new Response(JSON.stringify({
        routes: [{
          distanceMeters: 4000,
          duration: '600s',
          polyline: { encodedPolyline: encode([[13, 80], [13, end]]) },
        }],
      }), { status: 200 });
    }) as typeof fetch;

    const { default: app } = require('../app');
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  after(async () => {
    globalThis.fetch = realFetch;
    server?.close();
    await require('../config/prisma').default.$disconnect();
  });

  it('runs a ride from request to payment', async () => {
    const driver = await user('driver', 'DRIVER');
    const asha = await user('asha', 'PASSENGER');
    const bina = await user('bina', 'PASSENGER');
    const rideId = await publish(driver, 20);
    const driverBody = { driverId: driver };

    const search = await call('POST', '/api/rides/search-overlap', {
      pickup: WCC, drop: `Halfway ${stamp}`,
    });
    assert.equal(search.body.matches.find((r: any) => r.id === rideId).estimatedFare, 50);

    const options = await call('POST', `/api/rides/dropoff-recommendations/${rideId}`, {
      pickup: WCC, drop: `Halfway ${stamp}`,
    });
    assert.equal(options.body.destinationOption.fare, 50);
    assert.ok(options.body.recommendationsError);

    const first = await request(rideId, asha, {
      dropoff: { name: 'Quarter stop', lat: 13, lng: 80.01 },
    });
    assert.equal(first.status, 201, first.body.message);
    assert.equal(first.body.booking.passengerFare, 25);
    assert.equal((await request(rideId, asha)).status, 409);
    const second = await request(rideId, bina);
    assert.equal(second.status, 201);

    const requests = await call('GET', `/api/bookings/driver/${driver}`);
    const scores = requests.body.bookings.map((b: any) => b.matchScore);
    assert.deepEqual(scores, [...scores].sort((a, b) => b - a));

    const ashaId = first.body.booking.id;
    const patch = (path: string, body: object) => call('PATCH', path, body);
    const mine = async (id = asha) =>
      (await call('GET', `/api/bookings/passenger/${id}`)).body.bookings[0];
    const say = (userId: string) =>
      call('POST', `/api/bookings/${ashaId}/messages`, {
        userId, type: 'QUICK_STATUS', content: 'AT_PICKUP',
      });

    assert.equal((await say(asha)).status, 409); // no chat before acceptance
    assert.equal(
      (await patch(`/api/bookings/${ashaId}/decision`, { ...driverBody, decision: 'ACCEPT' })).status,
      200,
    );
    const { otp, approvedDropoff } = await mine();
    assert.match(otp, /^\d{4}$/);
    assert.equal(approvedDropoff, 'Quarter stop');
    const driverView = await call('GET', `/api/bookings/driver/${driver}`);
    assert.ok(!JSON.stringify(driverView.body).includes('"otp"'));
    assert.equal((await say(asha)).status, 201);
    assert.equal((await say(bina)).status, 404); // not her booking

    assert.equal((await patch(`/api/bookings/${ashaId}/end`, driverBody)).status, 409);
    const wrong = otp === '0000' ? '1111' : '0000';
    assert.equal((await patch(`/api/bookings/${ashaId}/start`, { ...driverBody, otp: wrong })).status, 400);
    assert.equal((await patch(`/api/bookings/${ashaId}/start`, { ...driverBody, otp })).status, 200);

    // Starting removes the ride from search and declines the unanswered request.
    const listed = await call('GET', '/api/rides');
    assert.ok(!listed.body.rides.some((r: any) => r.id === rideId));
    assert.equal((await mine(bina)).status, 'REJECTED');
    assert.equal((await mine()).status, 'IN_PROGRESS');
    assert.equal(
      (await patch(`/api/bookings/${ashaId}/cancel`, { actorId: asha })).status,
      409,
    );

    assert.equal((await patch(`/api/bookings/${ashaId}/end`, driverBody)).status, 200);
    const history = await call('GET', `/api/rides/driver/${driver}/history`);
    assert.equal(history.body.rides[0].status, 'COMPLETED');
    assert.equal(history.body.rides[0].totalFare, 25);

    assert.equal((await mine()).paymentAcknowledgedAt, null);
    await patch(`/api/bookings/${ashaId}/acknowledge-payment`, { passengerId: asha });
    assert.ok((await mine()).paymentAcknowledgedAt);

    const timeline = await call('GET', `/api/bookings/${ashaId}/timeline?userId=${asha}`);
    assert.equal(timeline.body.chatOpen, false);
    assert.equal(timeline.body.events.length, 5);
  });

  it('cancels from either side and keeps seats correct', async () => {
    const driver = await user('driver2', 'DRIVER');
    const asha = await user('asha2', 'PASSENGER');
    const bina = await user('bina2', 'PASSENGER');
    const later = await publish(driver, 60);
    const soon = await publish(driver, 5);
    const patch = (path: string, body: object) => call('PATCH', path, body);
    const seats = async () =>
      Object.fromEntries(
        (await call('GET', `/api/rides/driver/${driver}/active`)).body.rides.map(
          (r: any) => [r.id, r.availableSeats],
        ),
      );

    const early = (await request(later, asha)).body.booking.id;
    const late = (await request(soon, asha)).body.booking.id;
    const other = (await request(later, bina)).body.booking.id;
    assert.equal((await request(later, asha, { phone: '123' })).status, 400);

    assert.equal((await patch(`/api/bookings/${early}/cancel`, { actorId: asha })).status, 200);
    assert.equal((await patch(`/api/bookings/${late}/cancel`, { actorId: asha })).status, 409);

    await patch(`/api/bookings/${other}/decision`, { driverId: driver, decision: 'ACCEPT' });
    assert.equal(
      (await patch(`/api/bookings/${other}/start`, { driverId: driver, otp: '0000' })).status,
      409, // too early
    );
    assert.equal(
      (await patch(`/api/bookings/${other}/cancel`, { actorId: driver, reason: 'Car trouble' })).status,
      200,
    );
    assert.equal((await seats())[later], 2);
    assert.equal((await seats())[soon], 1);

    assert.equal((await patch(`/api/rides/${soon}/cancel`, { driverId: driver })).status, 200);
    const bookings = (await call('GET', `/api/bookings/passenger/${asha}`)).body.bookings;
    assert.ok(bookings.every((b: any) => b.status === 'CANCELLED'));
  });

  it('rejects bad requests with JSON errors', async () => {
    assert.equal((await call('POST', '/api/bookings', '{bad')).status, 400);
    assert.equal((await call('POST', '/api/bookings', {})).status, 400);
    assert.equal((await call('GET', '/api/nope')).status, 404);
  });
});
