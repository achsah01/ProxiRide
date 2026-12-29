// Database side of state changes, shared by the ride and booking routes.
import prisma from '../config/prisma';
import type { Actor, BookingState } from './bookingStateMachine';
import { assertTransition } from './bookingStateMachine';

export type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

export const serializable = { isolationLevel: 'Serializable' as const };

export const logEvent = (
  tx: Tx,
  bookingId: string,
  content: string,
  senderRole: Actor = 'SYSTEM',
  senderId: string | null = null,
) =>
  tx.bookingEvent.create({
    data: { bookingId, content, senderRole, senderId, type: 'STATE_CHANGE' },
  });

type Closable = {
  id: string;
  rideId: string;
  seats: number;
  status: string;
};

// Decline or cancel a booking: release its seat hold, lock the OTP, log it.
export const closeBooking = async (
  tx: Tx,
  booking: Closable,
  to: 'REJECTED' | 'CANCELLED',
  actor: Actor,
  actorId: string | null,
  reason: string,
) => {
  assertTransition(booking.status as BookingState, to, actor);
  await tx.booking.update({
    where: { id: booking.id },
    data: {
      status: to,
      otp: null,
      approvedDropoff: null,
      dropoffApprovalStatus: to === 'REJECTED' ? 'REJECTED' : 'NOT_REQUESTED',
      ...(to === 'CANCELLED'
        ? { cancelledBy: actor, cancelReason: reason, cancelledAt: new Date() }
        : {}),
    },
  });
  await tx.ride.update({
    where: { id: booking.rideId },
    data: { reservedSeats: { decrement: booking.seats } },
  });
  const who = { RIDER: 'the passenger', DRIVER: 'the driver', SYSTEM: 'the system' }[actor];
  await logEvent(
    tx,
    booking.id,
    `${to === 'REJECTED' ? 'Request declined' : 'Booking cancelled'} by ${who}. Reason: ${reason}`,
    actor,
    actorId,
  );
};

// A running ride ends itself once nobody is waiting or on board.
export const finishRideIfDone = async (tx: Tx, rideId: string) => {
  const open = await tx.booking.count({
    where: { rideId, status: { in: ['ACCEPTED', 'IN_PROGRESS'] } },
  });
  if (open > 0) return false;

  const finished = await tx.ride.updateMany({
    where: { id: rideId, status: 'IN_PROGRESS' },
    data: { status: 'COMPLETED', completedAt: new Date() },
  });
  return finished.count === 1;
};

// Requests the driver never answered lapse at departure time.
export const expireStaleRequests = async () => {
  const stale = await prisma.booking.findMany({
    where: { status: 'PENDING', ride: { departureTime: { lt: new Date() } } },
    take: 50,
  });

  for (const booking of stale) {
    await prisma.$transaction(async tx => {
      const current = await tx.booking.findUnique({ where: { id: booking.id } });
      if (current?.status !== 'PENDING') return;
      await closeBooking(tx, current, 'CANCELLED', 'SYSTEM', null, 'No reply before departure.');
    }, serializable);
  }
};
