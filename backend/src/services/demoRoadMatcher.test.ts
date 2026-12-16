import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoadOverlapPercent,
  projectRoadPoint,
  roadPathLengthKm,
  type RoadPoint,
} from './demoRoadMatcher';

const eastbound: RoadPoint[] = [
  { lat: 13.0000, lng: 80.2000 },
  { lat: 13.0000, lng: 80.2100 },
  { lat: 13.0000, lng: 80.2200 },
];
const samePath: RoadPoint[] = [...eastbound];

test('road path length is positive and approximately proportional to longitude span', () => {
  const length = roadPathLengthKm(eastbound);
  assert.ok(length > 2 && length < 2.3);
});

test('identical road geometry has complete corridor overlap', () => {
  assert.equal(calculateRoadOverlapPercent(eastbound, samePath), 100);
});

test('parallel roads outside the corridor tolerance do not overlap', () => {
  const parallel = eastbound.map(point => ({ lat: point.lat + 0.01, lng: point.lng }));
  assert.equal(calculateRoadOverlapPercent(eastbound, parallel), 0);
});

test('projection reports distance and along-route position', () => {
  const projected = projectRoadPoint({ lat: 13.0005, lng: 80.2100 }, eastbound);
  assert.ok(projected.distanceKm > 0.04 && projected.distanceKm < 0.07);
  assert.ok(projected.alongKm > 1 && projected.alongKm < 1.2);
});

test('reverse-direction geometry is not treated as full directional overlap', () => {
  assert.ok(calculateRoadOverlapPercent(eastbound, [...eastbound].reverse()) < 20);
});
