import { Router } from 'express';
import prisma from '../config/prisma';

const router = Router();

function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

// POST /api/bookings
// Reserve seats and create a pending booking.
router.post('/', async (req, res) => {
  try {
    const { rideId, passengerId, seats = 1 } = req.body ?? {};

    if (
      typeof rideId !== 'string' ||
      !rideId.trim() ||
      typeof passengerId !== 'string' ||
      !passengerId.trim() ||
      !Number.isInteger(seats) ||
      seats <= 0
    ) {
      res.status(400).json({
        success: false,
        message: 'A ride ID, passenger ID, and positive seat count are required.',
        booking: null,
      });
      return;
    }

    const passenger = await prisma.user.findUnique({
      where: { id: passengerId },
      select: { id: true, role: true },
    });

    if (!passenger || passenger.role !== 'PASSENGER') {
      res.status(404).json({
        success: false,
        message: 'Passenger profile not found.',
        booking: null,
      });
      return;
    }

    const booking = await prisma.$transaction(
      async transaction => {
        const ride = await transaction.ride.findUnique({
          where: { id: rideId },
        });

        if (!ride) {
          return { error: 'Ride not found.', status: 404 as const };
        }
// Do not allow another request while an earlier booking is active.
const activeBooking = await transaction.booking.findFirst({
  where: {
    rideId,
    passengerId,
    status: {
      in: ['PENDING', 'ACCEPTED'],
    },
  },
});

if (activeBooking) {
  return {
    error: 'You already have an active booking for this ride.',
    status: 409 as const,
  };
}
        if (ride.driverId === passengerId) {
          return {
            error: 'You cannot book your own ride.',
            status: 400 as const,
          };
        }

        if (
          ride.status !== 'UPCOMING' ||
          ride.departureTime <= new Date()
        ) {
          return {
            error: 'This ride is no longer available for booking.',
            status: 409 as const,
          };
        }

        if (seats > ride.totalSeats) {
          return {
            error: 'The requested number of seats exceeds the ride capacity.',
            status: 400 as const,
          };
        }

        // Atomically reserve seats only if enough remain.
        const reservation = await transaction.ride.updateMany({
          where: {
            id: rideId,
            status: 'UPCOMING',
            departureTime: { gt: new Date() },
            reservedSeats: { lte: ride.totalSeats - seats },
          },
          data: {
            reservedSeats: { increment: seats },
          },
        });

        if (reservation.count !== 1) {
          return {
            error: 'Not enough seats are available for this booking.',
            status: 409 as const,
          };
        }

        return {
          booking: await transaction.booking.create({
            data: {
              rideId,
              passengerId,
              seats,
              status: 'PENDING',
            },
          }),
        };
      },
      { isolationLevel: 'Serializable' },
    );

    if ('error' in booking) {
      res.status(booking.status ?? 400).json({
        success: false,
        message: booking.error,
        booking: null,
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Booking request created successfully.',
      booking: booking.booking,
    });
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2002')) {
      res.status(409).json({
        success: false,
        message: 'You already have a booking for this ride.',
        booking: null,
      });
      return;
    }

    console.error('Booking creation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not create booking.',
      booking: null,
    });
  }
});

// GET /api/bookings/passenger/:passengerId
router.get('/passenger/:passengerId', async (req, res) => {
  try {
    const { passengerId } = req.params;

    const bookings = await prisma.booking.findMany({
      where: { passengerId },
      include: {
        ride: {
          select: {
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

    res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error('Fetching passenger bookings failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not retrieve passenger bookings.',
    });
  }
});

// GET /api/bookings/driver/:driverId
router.get('/driver/:driverId', async (req, res) => {
  try {
    const { driverId } = req.params;

    const bookings = await prisma.booking.findMany({
      where: {
        ride: { driverId },
      },
      include: {
        passenger: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
        ride: {
          select: {
            id: true,
            pickup: true,
            drop: true,
            departureTime: true,
            farePerSeat: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error('Fetching driver bookings failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not retrieve driver bookings.',
    });
  }
});

// PATCH /api/bookings/:bookingId/cancel
// A passenger may cancel a pending or accepted booking.
router.patch('/:bookingId/cancel', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { passengerId } = req.body ?? {};

    if (typeof passengerId !== 'string' || !passengerId.trim()) {
      res.status(400).json({
        success: false,
        message: 'Passenger ID is required.',
        booking: null,
      });
      return;
    }

    const result = await prisma.$transaction(
      async transaction => {
        const existing = await transaction.booking.findUnique({
          where: { id: bookingId },
        });

        if (!existing || existing.passengerId !== passengerId) {
          return {
            error: 'Booking not found for this passenger.',
            status: 404 as const,
          };
        }

        if (!['PENDING', 'ACCEPTED'].includes(existing.status)) {
          return {
            error: 'This booking can no longer be cancelled.',
            status: 409 as const,
          };
        }

        const updated = await transaction.booking.updateMany({
          where: {
            id: bookingId,
            passengerId,
            status: { in: ['PENDING', 'ACCEPTED'] },
          },
          data: { status: 'CANCELLED' },
        });

        if (updated.count !== 1) {
          return {
            error: 'Booking status changed. Please refresh and try again.',
            status: 409 as const,
          };
        }

        await transaction.ride.update({
          where: { id: existing.rideId },
          data: {
            reservedSeats: { decrement: existing.seats },
          },
        });

        return {
          booking: await transaction.booking.findUnique({
            where: { id: bookingId },
          }),
        };
      },
      { isolationLevel: 'Serializable' },
    );

    if ('error' in result) {
      res.status(result.status ?? 400).json({
        success: false,
        message: result.error,
        booking: null,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking: result.booking,
    });
  } catch (error) {
    console.error('Booking cancellation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not cancel booking.',
      booking: null,
    });
  }
});

// PATCH /api/bookings/:bookingId/decision
// The driver who owns the ride can accept or reject a pending request.
router.patch('/:bookingId/decision', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { driverId, decision } = req.body ?? {};

    if (
      typeof driverId !== 'string' ||
      !driverId.trim() ||
      !['ACCEPT', 'REJECT'].includes(decision)
    ) {
      res.status(400).json({
        success: false,
        message: 'Driver ID and a valid decision (ACCEPT or REJECT) are required.',
        booking: null,
      });
      return;
    }

    const result = await prisma.$transaction(
      async transaction => {
        const existing = await transaction.booking.findUnique({
          where: { id: bookingId },
          include: { ride: { select: { driverId: true } } },
        });

        if (!existing || existing.ride.driverId !== driverId) {
          return {
            error: 'Booking not found for this driver.',
            status: 404 as const,
          };
        }

        if (existing.status !== 'PENDING') {
          return {
            error: 'Only pending bookings can be accepted or rejected.',
            status: 409 as const,
          };
        }

        const updated = await transaction.booking.updateMany({
          where: {
            id: bookingId,
            status: 'PENDING',
          },
          data: {
            status: decision === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED',
          },
        });

        if (updated.count !== 1) {
          return {
            error: 'Booking status changed. Please refresh and try again.',
            status: 409 as const,
          };
        }

        if (decision === 'REJECT') {
          await transaction.ride.update({
            where: { id: existing.rideId },
            data: {
              reservedSeats: { decrement: existing.seats },
            },
          });
        }

        return {
          booking: await transaction.booking.findUnique({
            where: { id: bookingId },
          }),
        };
      },
      { isolationLevel: 'Serializable' },
    );

    if ('error' in result) {
      res.status(result.status ?? 400).json({
        success: false,
        message: result.error,
        booking: null,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message:
        decision === 'ACCEPT'
          ? 'Booking accepted successfully.'
          : 'Booking rejected successfully.',
      booking: result.booking,
    });
  } catch (error) {
    console.error('Booking decision failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not update booking decision.',
      booking: null,
    });
  }
});

export default router;