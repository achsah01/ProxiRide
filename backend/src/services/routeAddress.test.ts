import test from 'node:test';
import assert from 'node:assert/strict';
import { WCC_ADDRESS, hasExactlyOneWccEndpoint, isWccAddress, resolveChennaiAddress } from './routeAddress';

test('recognizes the supplied WCC Plus Code and college name', () => {
  assert.equal(isWccAddress('369X+VCM, 51, College Road, Chennai'), true);
  assert.equal(isWccAddress("Women's Christian College"), true);
});

test('canonicalizes WCC to the exact user-provided campus address', () => {
  assert.equal(resolveChennaiAddress('WCC Campus'), WCC_ADDRESS);
});

test('adds Chennai context to unqualified destinations without fabricating a place', () => {
  assert.equal(resolveChennaiAddress('Marina Beach'), 'Marina Beach, Chennai, Tamil Nadu, India');
  assert.equal(resolveChennaiAddress('Some Road, Chennai'), 'Some Road, Chennai');
});

test('requires exactly one WCC endpoint', () => {
  assert.equal(hasExactlyOneWccEndpoint('WCC', 'Marina Beach'), true);
  assert.equal(hasExactlyOneWccEndpoint('Marina Beach', 'WCC'), true);
  assert.equal(hasExactlyOneWccEndpoint('WCC', 'WCC Campus'), false);
  assert.equal(hasExactlyOneWccEndpoint('Marina Beach', 'Egmore'), false);
});
