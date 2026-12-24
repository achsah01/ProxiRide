
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateRouteDistanceMeters,
  getPointAtRouteDistance,
} from './routeMatchingService';

import {
  filterPlacesAlongSharedRoute,
  type SharedRouteSection,
} from './dropoffRecommendationService';

import type { RoutePoint } from './googleRoutesService';
import type { NearbyPlace } from './googlePlacesService';

// A simplified east-west road.
const westPoint: RoutePoint = {
  lat: 13.0000,
  lng: 80.0000,
};

const eastPoint: RoutePoint = {
  lat: 13.0000,
  lng: 80.0200,
};

const passengerRoute = [westPoint, eastPoint];

const routeDistance =
  calculateRouteDistanceMeters(passengerRoute);

// Only the middle part of the passenger route is shared.
const sharedSection: SharedRouteSection = {
  startDistanceMeters: 500,
  endDistanceMeters: 1500,
};

const createBusStop = (
  id: string,
  distanceAlongRoute: number,
  latitudeOffset = 0,
): NearbyPlace => {
  const point = getPointAtRouteDistance(
    passengerRoute,
    distanceAlongRoute,
  );

  if (!point) {
    throw new Error('Could not create test location.');
  }

  return {
    id,
    name: `Bus Stop ${id}`,
    address: 'Test address, Chennai',
    location: {
      lat: point.lat + latitudeOffset,
      lng: point.lng,
    },
    primaryType: 'bus_stop',
    types: ['bus_stop'],
  };
};

describe('Drop-off recommendation filtering', () => {
  it('accepts a bus stop located inside the shared section', () => {
    const stop = createBusStop('stop-1', 1000);

    const result = filterPlacesAlongSharedRoute(
      [stop],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'stop-1');
  });

  it('rejects a bus stop too far from the passenger route', () => {
    const stop = createBusStop('far-stop', 1000, 0.003);

    const result = filterPlacesAlongSharedRoute(
      [stop],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 0);
  });

  it('rejects a bus stop before the shared section', () => {
    const stop = createBusStop('before-stop', 200);

    const result = filterPlacesAlongSharedRoute(
      [stop],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 0);
  });

  it('rejects a bus stop beyond the shared section', () => {
    const stop = createBusStop('after-stop', 1800);

    const result = filterPlacesAlongSharedRoute(
      [stop],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 0);
  });

  it('removes duplicate Google Places IDs', () => {
    const firstResult = createBusStop('duplicate-1', 700);
    const secondResult = createBusStop('duplicate-1', 1200);

    const result = filterPlacesAlongSharedRoute(
      [firstResult, secondResult],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'duplicate-1');
  });

  it('returns recommendations in passenger journey order', () => {
    const laterStop = createBusStop('later', 1300);
    const earlierStop = createBusStop('earlier', 700);
    const middleStop = createBusStop('middle', 1000);

    const result = filterPlacesAlongSharedRoute(
      [laterStop, earlierStop, middleStop],
      passengerRoute,
      sharedSection,
    );

    assert.deepEqual(
      result.map((place) => place.id),
      ['earlier', 'middle', 'later'],
    );
  });

  it('rejects places that are not public transport locations', () => {
    const busStop = createBusStop('bus-stop', 1000);

    const shoppingCentre: NearbyPlace = {
      ...createBusStop('shopping-centre', 1100),
      primaryType: 'shopping_mall',
      types: ['shopping_mall'],
    };

    const result = filterPlacesAlongSharedRoute(
      [busStop, shoppingCentre],
      passengerRoute,
      sharedSection,
    );

    assert.deepEqual(
      result.map((place) => place.id),
      ['bus-stop'],
    );
  });

  it('handles an empty list of Google Places results', () => {
    const result = filterPlacesAlongSharedRoute(
      [],
      passengerRoute,
      sharedSection,
    );

    assert.deepEqual(result, []);
  });

  it('does not search beyond the passenger route distance', () => {
    const stop = createBusStop(
      'outside-route',
      routeDistance + 100,
    );

    const result = filterPlacesAlongSharedRoute(
      [stop],
      passengerRoute,
      sharedSection,
    );

    assert.equal(result.length, 0);
  });
  it('rejects stops within 500 metres of passenger pickup', () => {
    const nearPickup = createBusStop('near-pickup', 300);
    const fartherStop = createBusStop('farther-stop', 700);

    const fullSharedSection: SharedRouteSection = {
      startDistanceMeters: 0,
      endDistanceMeters: routeDistance,
    };

    const result = filterPlacesAlongSharedRoute(
      [nearPickup, fartherStop],
      passengerRoute,
      fullSharedSection,
    );

    assert.deepEqual(
      result.map((place) => place.id),
      ['farther-stop'],
    );
  });

  it('removes geographically duplicated stops with different IDs', () => {
    const firstStop = createBusStop('first-stop', 700);
    const nearbyStop = createBusStop('nearby-stop', 800);
    const distantStop = createBusStop('distant-stop', 1200);

    const result = filterPlacesAlongSharedRoute(
      [firstStop, nearbyStop, distantStop],
      passengerRoute,
      {
        startDistanceMeters: 0,
        endDistanceMeters: routeDistance,
      },
    );

    assert.deepEqual(
      result.map((place) => place.id),
      ['first-stop', 'distant-stop'],
    );
  });
});
