import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateRouteOverlap,
  evaluateRouteMatch,
  evaluateDestinationCompatibility,
  evaluateCompleteRouteMatch,
  ROUTE_MATCH_SETTINGS,
} from './routeMatchingService';

import type { RoutePoint } from './googleRoutesService';

// Test coordinates represent a simplified east-west road in Chennai.
const westPoint: RoutePoint = { lat: 13.0000, lng: 80.0000 };
const middlePoint: RoutePoint = { lat: 13.0000, lng: 80.0100 };
const eastPoint: RoutePoint = { lat: 13.0000, lng: 80.0200 };
const farPoint: RoutePoint = { lat: 13.0200, lng: 80.0000 };

describe('Route matching geometry', () => {
  it('detects identical routes travelling in the same direction', () => {
    const result = calculateRouteOverlap(
      [westPoint, eastPoint],
      [westPoint, eastPoint],
    );

    assert.equal(result.isSameDirection, true);
    assert.ok(result.sharedDistanceMeters > 1500);
    assert.ok(result.overlapRatio > 0.9);
  });

  it('detects routes that share only part of their journey', () => {
  const result = calculateRouteOverlap(
    [westPoint, eastPoint],
    [middlePoint, eastPoint],
  );

  assert.equal(result.isSameDirection, true);
  assert.ok(result.sharedDistanceMeters >= 900);
  assert.ok(result.overlapRatio < 1);

  // The shared section must have valid start and end positions.
  assert.notEqual(
    result.sharedSectionStartPassengerMeters,
    null,
  );
  assert.notEqual(
    result.sharedSectionEndPassengerMeters,
    null,
  );
  assert.notEqual(
    result.sharedSectionStartDriverMeters,
    null,
  );
  assert.notEqual(
    result.sharedSectionEndDriverMeters,
    null,
  );

  // The section must move forward along both routes.
  assert.ok(
    result.sharedSectionEndPassengerMeters! >
    result.sharedSectionStartPassengerMeters!,
  );
  assert.ok(
    result.sharedSectionEndDriverMeters! >
    result.sharedSectionStartDriverMeters!,
  );
});

  it('rejects routes travelling in opposite directions', () => {
    const result = calculateRouteOverlap(
      [westPoint, eastPoint],
      [eastPoint, westPoint],
    );

    assert.equal(result.isSameDirection, false);
    assert.equal(result.sharedDistanceMeters, 0);
    assert.equal(result.overlapRatio, 0);
  });

  it('does not match geographically distant routes', () => {
    const result = calculateRouteOverlap(
      [westPoint, eastPoint],
      [farPoint, { lat: 13.0200, lng: 80.0200 }],
    );

    assert.equal(result.sharedDistanceMeters, 0);
    assert.equal(result.matchedSampleCount, 0);
    assert.equal(result.isSameDirection, false);
  });

  it('uses the configured route corridor', () => {
    assert.equal(
      ROUTE_MATCH_SETTINGS.routeCorridorMeters,
      150,
    );
  });

  it('accepts a valid match with nearby pickups and sufficient shared distance', () => {
    const result = evaluateRouteMatch(
      westPoint,
      [westPoint, eastPoint],
      westPoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isMatch, true);
    assert.equal(result.rejectionReason, null);
    assert.ok(result.sharedDistanceMeters >= 1000);
    assert.equal(result.pickupDistanceMeters, 0);
    assert.ok(result.matchScore > 0);
  });

  it('rejects a match when driver pickup is too far away', () => {
    const result = evaluateRouteMatch(
      westPoint,
      [westPoint, eastPoint],
      farPoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isMatch, false);
    assert.equal(
      result.rejectionReason,
      'Driver pickup is too far from passenger pickup.',
    );
  });

  it('rejects a match when the shared route is shorter than 1 kilometre', () => {
    const shortPoint: RoutePoint = {
      lat: 13.0000,
      lng: 80.0050,
    };

    const result = evaluateRouteMatch(
      westPoint,
      [westPoint, shortPoint],
      westPoint,
      [westPoint, shortPoint],
    );

    assert.equal(result.isMatch, false);
    assert.equal(
      result.rejectionReason,
      'Not enough shared road distance.',
    );
  });

  it('rejects opposite-direction routes as ride matches', () => {
    const westwardPoint: RoutePoint = {
      lat: 13.0000,
      lng: 79.9900,
    };

    const result = evaluateRouteMatch(
      westPoint,
      [westPoint, eastPoint],
      westPoint,
      [westPoint, westwardPoint],
    );

    assert.equal(result.isMatch, false);
    assert.equal(
      result.rejectionReason,
      'Driver and passenger are not travelling in the same direction.',
    );
  });

  it('accepts a destination directly on the driver route', () => {
    const result = evaluateDestinationCompatibility(
      middlePoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isCompatible, true);
    assert.equal(result.distanceFromDriverRouteMeters, 0);
    assert.equal(result.destinationScore, 1);
    assert.ok(
      (result.driverRouteRemainingMeters ?? 0) > 0,
    );
  });

  it('accepts a destination close to the driver route', () => {
    const nearbyDestination: RoutePoint = {
      lat: 13.0005,
      lng: 80.0100,
    };

    const result = evaluateDestinationCompatibility(
      nearbyDestination,
      [westPoint, eastPoint],
    );

    assert.equal(result.isCompatible, true);
    assert.ok(result.distanceFromDriverRouteMeters <= 500);
    assert.ok(result.destinationScore > 0);
  });

  it('rejects a destination far from the driver route', () => {
    const result = evaluateDestinationCompatibility(
      farPoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isCompatible, false);
    assert.ok(result.distanceFromDriverRouteMeters > 500);
    assert.equal(result.destinationScore, 0);
  });

  it('accepts a complete match with sufficient overlap and a nearby destination', () => {
    const result = evaluateCompleteRouteMatch(
      westPoint,
      middlePoint,
      [westPoint, eastPoint],
      westPoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isMatch, true);
    assert.equal(result.rejectionReason, null);
    assert.ok(result.matchScore > 0);
    assert.ok(result.destinationScore > 0);
  });

  it('rejects a complete match when the destination is too far away', () => {
    const result = evaluateCompleteRouteMatch(
      westPoint,
      farPoint,
      [westPoint, eastPoint],
      westPoint,
      [westPoint, eastPoint],
    );

    assert.equal(result.isMatch, false);
    assert.equal(
      result.rejectionReason,
      'Passenger destination is too far from the driver route.',
    );
    assert.equal(result.matchScore, 0);
  });

it('rejects a destination that is behind the driver pickup', () => {
  const result = evaluateCompleteRouteMatch(
    middlePoint,
    westPoint,
    [middlePoint, eastPoint],
    middlePoint,
    [westPoint, eastPoint],
  );

  assert.equal(result.isMatch, false);
  assert.equal(
    result.rejectionReason,
    'Passenger destination is not ahead of the driver pickup.',
  );
  assert.equal(result.matchScore, 0);
});

});
