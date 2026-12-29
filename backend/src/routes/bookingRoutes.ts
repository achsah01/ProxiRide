import { Router } from 'express';
import prisma from '../config/prisma';
import {
  calculateGoogleRoutes,
  decodePolyline,
} from '../services/googleRoutesService';
import { evaluateCompleteRouteMatch } from '../services/routeMatchingService';
import { HttpError, isValidAddress, requireId } from '../services/httpError';
import { toDriverBooking, toPassengerBooking } from '../services/bookingView';
import {
  TRIP_RULES,
  calculateProportionalFare,
  canDriverStart,
  canPassengerCancel,
  generateOtp,
  measureTrip,
  normalizeIndianMobile,
} from '../services/tripRules';
import {
  QUICK_STATUSES,
  assertTransition,
  isChatOpen,
  type BookingState,
} from '../services/bookingStateMachine';
import {
  closeBooking,
  expireStaleRequests,
  finishRideIfDone,
  logEvent,
  serializable,
} from '../services/bookingLifecycle';

const router = Router();

type Dropoff = { name: string; lat: number; lng: number };

const parseDropoff = (value: unknown): Dropoff | null => {
  if (value === undefined || value === null) return null;
  const { name, lat, lng } = value as Partial<Dropoff>;

  if (
    !isValidAddress(name) ||
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    !(Math.abs(lat) <= 90) ||
    !(Math.abs(lng) <= 180)
  ) {
    throw new HttpError(400, 'The chosen drop-off is invalid.');
  }

  return { name: name.trim(), lat, lng };
};

const requirePhone = (value: unknown): string => {
  const phone = normalizeIndianMobile(value);
  if (!phone) {
    throw new HttpError(400, 'Enter a valid 10-digit Indian mobile number.');
  }
  return phone;
};

// POST /api/bookings
// Request a seat. The server checks the route match and works out the distance
// and fare itself; nothing money-related is taken from the app.
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const rideId = requireId(body.rideId, 'Ride ID');
  const passengerId = requireId(body.passengerId, 'Passenger ID');
  const seats = body.seats ?? 1;
  const { pickup, drop } = body;

  if (!Number.isInteger(seats) || seats <= 0) {
    throw new HttpError(400, 'Seat count must be a positive whole number.');
  }
  if (!isValidAddress(pickup) || !isValidAddress(drop)) {
    throw new HttpError(400, 'Valid pickup and destination addresses are required.');
  }

  const chosen = parseDropoff(body.dropoff);
  // The driver needs a number to call if the passenger is late.
  const phone = requirePhone(body.phone);

  const passenger = await prisma.user.findUnique({
    where: { id: passengerId },
    select: { id: true, role: true },
  });
  if (!passenger || passenger.role !== 'PASSENGER') {
    throw new HttpError(404, 'Passenger profile not found.');
  }

  const ride = await prisma.ride.findUnique({ where: { id: rideId } });
  if (!ride) throw new HttpError(404, 'Ride not found.');
  if (ride.driverId === passengerId) {
    throw new HttpError(400, 'You cannot book your own ride.');
  }
  if (
    ride.status !== 'UPCOMING' ||
    ride.departureTime <= new Date() ||
    !ride.routePolyline
  ) {
    throw new HttpError(409, 'This ride is no longer available for booking.');
  }
  if (seats > ride.totalSeats) {
    throw new HttpError(400, 'The requested number of seats exceeds the ride capacity.');
  }

  const passengerRoute = (
    await calculateGoogleRoutes(pickup.trim(), drop.trim())
  ).routes[0];
  const driverRoute = decodePolyline(ride.routePolyline);
  const start = passengerRoute.points[0];
  const destination = passengerRoute.points[passengerRoute.points.length - 1];

  const match = evaluateCompleteRouteMatch(
    start,
    destination,
    passengerRoute.points,
    driverRoute[0],
    driverRoute,
  );
  if (!match.isMatch) {
    throw new HttpError(409, match.rejectionReason ?? 'This ride does not match your route.');
  }

  const trip = chosen
    ? measureTrip(start, chosen, driverRoute, TRIP_RULES.maxStopOffsetMeters)
    : measureTrip(start, destination, driverRoute, TRIP_RULES.maxDestinationOffsetMeters);
  const wholeTrip = measureTrip(
    start,
    destination,
    driverRoute,
    TRIP_RULES.maxDestinationOffsetMeters,
  );

  // A proposed stop must be on the way, not beyond the requested destination.
  if (
    !trip ||
    !wholeTrip ||
    trip.travelledMeters > wholeTrip.travelledMeters + TRIP_RULES.maxStopOffsetMeters
  ) {
    throw new HttpError(400, 'That drop-off is not on this ride’s route to your destination.');
  }

  const booking = await prisma.$transaction(async transaction => {
    const activeBooking = await transaction.booking.findFirst({
      where: { rideId, passengerId, status: { in: ['PENDING', 'ACCEPTED'] } },
    });
    if (activeBooking) {
      throw new HttpError(409, 'You already have an active booking for this ride.');
    }

    // Atomically reserve seats only if enough remain.
    const reservation = await transaction.ride.updateMany({
      where: {
        id: rideId,
        status: 'UPCOMING',
        departureTime: { gt: new Date() },
        reservedSeats: { lte: ride.totalSeats - seats },
      },
      data: { reservedSeats: { increment: seats } },
    });
    if (reservation.count !== 1) {
      throw new HttpError(409, 'Not enough seats are available for this booking.');
    }

    const created = await transaction.booking.create({
      data: {
        rideId,
        passengerId,
        seats,
        status: 'PENDING',
        passengerPickup: pickup.trim(),
        requestedDrop: drop.trim(),
        passengerPhone: phone,
        proposedDropoff: chosen ? chosen.name : drop.trim(),
        proposedDropoffLat: chosen ? chosen.lat : destination.lat,
        proposedDropoffLng: chosen ? chosen.lng : destination.lng,
        dropoffApprovalStatus: 'PENDING',
        passengerDistanceMeters: trip.travelledMeters,
        passengerFare: calculateProportionalFare(
          ride.farePerSeat,
          trip.travelledMeters,
          trip.rideMeters,
          seats,
        ),
        matchScore: match.matchScore,
        rideDistanceMeters: trip.rideMeters,
      },
    });
    await logEvent(transaction, created.id, `Passenger requested ${seats} seat(s).`, 'RIDER', passengerId);
    return created;
  }, serializable);

  res.status(201).json({
    success: true,
    message: 'Booking request created successfully.',
    booking,
  });
});

// GET /api/bookings/passenger/:passengerId
router.get('/passenger/:passengerId', async (req, res) => {
  await expireStaleRequests();
  const bookings = await prisma.booking.findMany({
    where: { passengerId: req.params.passengerId },
    include: {
      ride: {
        select: {
          pickup: true,
          drop: true,
          departureTime: true,
          farePerSeat: true,
          status: true,
          driver: { select: { displayName: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    bookings: bookings.map(booking => toPassengerBooking(booking)),
  });
});

// GET /api/bookings/driver/:driverId
// Pending requests first, best route match to worst.
router.get('/driver/:driverId', async (req, res) => {
  await expireStaleRequests();
  const bookings = await prisma.booking.findMany({
    where: { ride: { driverId: req.params.driverId } },
    include: {
      passenger: { select: { id: true, displayName: true, email: true } },
      ride: {
        select: {
          id: true,
          pickup: true,
          drop: true,
          departureTime: true,
          farePerSeat: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  bookings.sort((a, b) => {
    const pending = Number(b.status === 'PENDING') - Number(a.status === 'PENDING');
    if (pending !== 0) return pending;
    if (a.status !== 'PENDING') return 0;
    return (
      (b.matchScore ?? 0) - (a.matchScore ?? 0) ||
      a.createdAt.getTime() - b.createdAt.getTime()
    );
  });

  res.status(200).json({ success: true, bookings: bookings.map(toDriverBooking) });
});

// The booking, plus which side of it this user is on.
const findForUser = async (bookingId: string, userId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { ride: { select: { driverId: true, status: true, departureTime: true } } },
  });
  const role =
    booking?.passengerId === userId ? ('RIDER' as const)
      : booking?.ride.driverId === userId ? ('DRIVER' as const)
        : null;
  if (!booking || !role) throw new HttpError(404, 'Booking not found.');
  return { booking, role };
};

const findForDriver = async (bookingId: string, body: unknown) => {
  const driverId = requireId((body as { driverId?: unknown })?.driverId, 'Driver ID');
  const { booking, role } = await findForUser(bookingId, driverId);
  if (role !== 'DRIVER') throw new HttpError(404, 'Booking not found for this driver.');
  return { booking, driverId };
};

// GET /api/bookings/updates/:userId
// Latest things the other person (or the system) did on this user's bookings.
router.get('/updates/:userId', async (req, res) => {
  const { userId } = req.params;
  const events = await prisma.bookingEvent.findMany({
    where: {
      booking: { OR: [{ passengerId: userId }, { ride: { driverId: userId } }] },
      OR: [{ senderId: null }, { senderId: { not: userId } }],
    },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  res.status(200).json({ success: true, events });
});

// GET /api/bookings/:bookingId/timeline?userId=
router.get('/:bookingId/timeline', async (req, res) => {
  const userId = requireId(req.query.userId, 'User ID');
  const { booking } = await findForUser(req.params.bookingId, userId);
  const events = await prisma.bookingEvent.findMany({
    where: { bookingId: booking.id },
    orderBy: { createdAt: 'asc' },
  });
  res.status(200).json({ success: true, chatOpen: isChatOpen(booking.status), events });
});

// POST /api/bookings/:bookingId/messages
router.post('/:bookingId/messages', async (req, res) => {
  const userId = requireId(req.body?.userId, 'User ID');
  const { type, content } = req.body ?? {};
  const text = typeof content === 'string' ? content.trim() : '';
  const valid =
    (type === 'CHAT_MESSAGE' && text.length > 0 && text.length <= 500) ||
    (type === 'QUICK_STATUS' && QUICK_STATUSES.includes(text));
  if (!valid) {
    throw new HttpError(400, 'Send a message of up to 500 characters or a quick status.');
  }

  const { booking, role } = await findForUser(req.params.bookingId, userId);
  if (!isChatOpen(booking.status)) {
    throw new HttpError(409, 'Chat is only open for accepted and running trips.');
  }

  const event = await prisma.bookingEvent.create({
    data: { bookingId: booking.id, senderRole: role, senderId: userId, type, content: text },
  });
  res.status(201).json({ success: true, event });
});

// PATCH /api/bookings/:bookingId/decision
// Accepting approves the drop-off and fare, issues the OTP and opens the chat.
router.patch('/:bookingId/decision', async (req, res) => {
  const decision = req.body?.decision;
  if (decision !== 'ACCEPT' && decision !== 'REJECT') {
    throw new HttpError(400, 'Decision must be ACCEPT or REJECT.');
  }
  const { booking, driverId } = await findForDriver(req.params.bookingId, req.body);

  await prisma.$transaction(async transaction => {
    const current = await transaction.booking.findUniqueOrThrow({
      where: { id: booking.id },
      include: { ride: { select: { status: true } } },
    });
    if (current.ride.status !== 'UPCOMING') {
      throw new HttpError(409, 'This ride is no longer taking decisions.');
    }

    if (decision === 'REJECT') {
      assertTransition(current.status as BookingState, 'REJECTED', 'DRIVER');
      await closeBooking(transaction, current, 'REJECTED', 'DRIVER', driverId, 'Declined');
      return;
    }

    assertTransition(current.status as BookingState, 'ACCEPTED', 'DRIVER');
    await transaction.booking.update({
      where: { id: current.id },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        otp: generateOtp(),
        otpAttempts: 0,
        dropoffApprovalStatus: 'APPROVED',
        approvedDropoff: current.proposedDropoff,
      },
    });
    await logEvent(transaction, current.id, 'Request accepted. Chat unlocked.', 'DRIVER', driverId);
  }, serializable);

  res.status(200).json({
    success: true,
    message: decision === 'ACCEPT'
      ? 'Booking accepted successfully.'
      : 'Booking rejected successfully.',
  });
});

// PATCH /api/bookings/:bookingId/start
// The driver enters the passenger's OTP. The first one starts the ride.
router.patch('/:bookingId/start', async (req, res) => {
  const otp = req.body?.otp;
  if (typeof otp !== 'string' || !/^\d{4}$/.test(otp)) {
    throw new HttpError(400, 'Enter the 4-digit OTP.');
  }
  const { booking, driverId } = await findForDriver(req.params.bookingId, req.body);

  assertTransition(booking.status as BookingState, 'IN_PROGRESS', 'DRIVER');
  if (!canDriverStart(booking.ride.departureTime)) {
    throw new HttpError(409, 'You can start the trip from 30 minutes before departure.');
  }

  // Count the attempt first so parallel guesses cannot get extra tries.
  const { otpAttempts, otp: expected } = await prisma.booking.update({
    where: { id: booking.id },
    data: { otpAttempts: { increment: 1 } },
    select: { otpAttempts: true, otp: true },
  });

  if (otpAttempts > TRIP_RULES.maxOtpAttempts || otp !== expected) {
    if (otpAttempts >= TRIP_RULES.maxOtpAttempts) {
      await prisma.booking.update({
        where: { id: booking.id },
        data: { otp: generateOtp(), otpAttempts: 0 },
      });
      throw new HttpError(429, 'Too many wrong attempts. The passenger has a new OTP.');
    }
    throw new HttpError(400, 'Invalid OTP. Please check with the passenger.');
  }

  await prisma.$transaction(async transaction => {
    const started = await transaction.booking.updateMany({
      where: { id: booking.id, status: 'ACCEPTED' },
      data: { status: 'IN_PROGRESS', startedAt: new Date(), otp: null },
    });
    if (started.count !== 1) {
      throw new HttpError(409, 'This booking changed. Please refresh.');
    }
    await logEvent(transaction, booking.id, 'OTP verified. Journey started.', 'DRIVER', driverId);

    // The first verified passenger unpublishes the ride.
    const first = await transaction.ride.updateMany({
      where: { id: booking.rideId, status: 'UPCOMING' },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
    });
    if (first.count === 1) {
      const waiting = await transaction.booking.findMany({
        where: { rideId: booking.rideId, status: 'PENDING' },
      });
      for (const request of waiting) {
        await closeBooking(transaction, request, 'REJECTED', 'SYSTEM', null, 'The journey has started.');
      }
    }
  }, serializable);

  res.status(200).json({ success: true, message: 'OTP verified. Journey started.' });
});

// PATCH /api/bookings/:bookingId/end
// The driver drops off one passenger. The last drop-off completes the ride.
router.patch('/:bookingId/end', async (req, res) => {
  const { booking, driverId } = await findForDriver(req.params.bookingId, req.body);

  await prisma.$transaction(async transaction => {
    const current = await transaction.booking.findUniqueOrThrow({ where: { id: booking.id } });
    assertTransition(current.status as BookingState, 'COMPLETED', 'DRIVER');
    await transaction.booking.update({
      where: { id: current.id },
      data: { status: 'COMPLETED', endedAt: new Date() },
    });
    await logEvent(transaction, current.id, 'Journey completed.', 'DRIVER', driverId);
    await finishRideIfDone(transaction, current.rideId);
  }, serializable);

  res.status(200).json({ success: true, message: 'Journey completed.' });
});

// PATCH /api/bookings/:bookingId/cancel
// Either side, any time before the OTP is verified.
router.patch('/:bookingId/cancel', async (req, res) => {
  const actorId = requireId(req.body?.actorId, 'User ID');
  const given = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  const reason = given.slice(0, 200) || 'Not given';
  const { booking, role } = await findForUser(req.params.bookingId, actorId);

  if (role === 'RIDER' && !canPassengerCancel(booking.ride.departureTime)) {
    throw new HttpError(409, 'Bookings can only be cancelled up to 10 minutes before departure.');
  }

  await prisma.$transaction(async transaction => {
    const current = await transaction.booking.findUniqueOrThrow({ where: { id: booking.id } });
    await closeBooking(transaction, current, 'CANCELLED', role, actorId, reason);
    await finishRideIfDone(transaction, current.rideId);
  }, serializable);

  res.status(200).json({ success: true, message: 'Booking cancelled successfully.' });
});

// PATCH /api/bookings/:bookingId/acknowledge-payment
// The passenger pressed OK on the amount-to-pay pop-up.
router.patch('/:bookingId/acknowledge-payment', async (req, res) => {
  const passengerId = requireId(req.body?.passengerId, 'Passenger ID');

  const updated = await prisma.booking.updateMany({
    where: { id: req.params.bookingId, passengerId, status: 'COMPLETED' },
    data: { paymentAcknowledgedAt: new Date() },
  });
  if (updated.count !== 1) throw new HttpError(404, 'Completed booking not found.');

  res.status(200).json({ success: true });
});

export default router;
