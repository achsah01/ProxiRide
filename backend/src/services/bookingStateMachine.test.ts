import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { assertTransition, canTransition, isChatOpen } from './bookingStateMachine';

describe('booking state machine', () => {
  it('follows the normal journey', () => {
    assert.equal(canTransition('PENDING', 'ACCEPTED', 'DRIVER'), true);
    assert.equal(canTransition('ACCEPTED', 'IN_PROGRESS', 'DRIVER'), true);
    assert.equal(canTransition('IN_PROGRESS', 'COMPLETED', 'DRIVER'), true);
  });

  it('rejects skipped steps, wrong actors and finished bookings', () => {
    assert.equal(canTransition('PENDING', 'IN_PROGRESS', 'DRIVER'), false);
    assert.equal(canTransition('PENDING', 'ACCEPTED', 'RIDER'), false);
    assert.equal(canTransition('IN_PROGRESS', 'CANCELLED', 'RIDER'), false);
    assert.throws(() => assertTransition('COMPLETED', 'CANCELLED', 'DRIVER'));
  });

  it('opens chat only for accepted and running trips', () => {
    assert.equal(isChatOpen('ACCEPTED'), true);
    assert.equal(isChatOpen('IN_PROGRESS'), true);
    assert.equal(isChatOpen('PENDING'), false);
    assert.equal(isChatOpen('CANCELLED'), false);
  });
});
