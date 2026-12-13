import { Router } from 'express';
import { Prisma, RideStatus, BookingStatus, UserRole } from '@prisma/client';
import prisma from '../config/prisma';

const router = Router();

// Create a pending demo booking
router.post('/', async (req, res) => {
  try {
    const { rideId, passengerId, seats } = req.body;

    if (
      typeof rideId !== 'string' ||
      typeof passengerId !== 'string' ||
      !Number.isInteger(seats) ||
      seats < 1 ||
      seats > 4
    ) {
      res.status(400).json({
        success: false,
        message: 'Valid ride, passenger, and seat count are required.',
      });
      return;
    }

    const booking = await prisma.$transaction(
      async tx => {
        const passenger = await tx.user.findUnique({
          where: { id: passengerId },
        });

        if (!passenger || passenger.role !== UserRole.PASSENGER) {
          throw new Error('INVALID_PASSENGER');
        }

        const ride = await tx.ride.findUnique({
          where: { id: rideId },
        });

        if (
          !ride ||
          ride.status !== RideStatus.UPCOMING ||
          ride.departureTime <= new Date()
        ) {
          throw new Error('RIDE_UNAVAILABLE');
        }

        // Atomically reserve seats only if enough remain.
        const updated = await tx.ride.updateMany({
          where: {
            id: rideId,
            status: RideStatus.UPCOMING,
            departureTime: { gt: new Date() },
            reservedSeats: {
              lte: ride.totalSeats - seats,
            },
          },
          data: {
            reservedSeats: { increment: seats },
          },
        });

        if (updated.count !== 1) {
          throw new Error('NOT_ENOUGH_SEATS');
        }

const existingBooking = await tx.booking.findUnique({
  where: {
    rideId_passengerId: {
      rideId,
      passengerId,
    },
  },
});

if (existingBooking) {
  if (
    existingBooking.status !== BookingStatus.CANCELLED &&
    existingBooking.status !== BookingStatus.REJECTED
  ) {
    throw new Error('EXISTING_BOOKING');
  }

  return tx.booking.update({
    where: {
      id: existingBooking.id,
    },
    data: {
      seats,
      status: BookingStatus.PENDING,
    },
  });
}

return tx.booking.create({
  data: {
    rideId,
    passengerId,
    seats,
    status: BookingStatus.PENDING,
  },
});
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    res.status(201).json({
      success: true,
      message: 'Demo booking created successfully.',
      booking,
    });
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        INVALID_PASSENGER: 'A valid passenger account is required.',
        RIDE_UNAVAILABLE: 'This ride is unavailable.',
        NOT_ENOUGH_SEATS: 'Not enough seats are available.',
        EXISTING_BOOKING: 'You already have an active booking for this ride.',
      };

      if (messages[error.message]) {
        res.status(400).json({
          success: false,
          message: messages[error.message],
        });
        return;
      }
    }

    console.error('Booking creation failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not create booking.',
    });
  }
});

// Get bookings for a passenger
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error('Fetching bookings failed:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch bookings.',
    });
  }
});

// Cancel a pending or accepted booking
router.patch('/:bookingId/cancel', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { passengerId } = req.body;

    if (typeof passengerId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Passenger ID is required.',
      });
      return;
    }

    const result = await prisma.$transaction(
      async tx => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
        });

        if (!booking) {
          throw new Error('BOOKING_NOT_FOUND');
        }

        if (booking.passengerId !== passengerId) {
          throw new Error('NOT_BOOKING_OWNER');
        }

        if (
          booking.status !== BookingStatus.PENDING &&
          booking.status !== BookingStatus.ACCEPTED
        ) {
          throw new Error('BOOKING_NOT_CANCELLABLE');
        }

        // Change status only if it is still cancellable.
        const changed = await tx.booking.updateMany({
          where: {
            id: bookingId,
            status: {
              in: [
                BookingStatus.PENDING,
                BookingStatus.ACCEPTED,
              ],
            },
          },
          data: {
            status: BookingStatus.CANCELLED,
          },
        });

        if (changed.count !== 1) {
          throw new Error('BOOKING_NOT_CANCELLABLE');
        }

        // Release the reserved seats in the same transaction.
        const released = await tx.ride.updateMany({
          where: {
            id: booking.rideId,
            reservedSeats: {
              gte: booking.seats,
            },
          },
          data: {
            reservedSeats: {
              decrement: booking.seats,
            },
          },
        });

        if (released.count !== 1) {
          throw new Error('SEAT_COUNT_INCONSISTENT');
        }

        return tx.booking.findUnique({
          where: { id: bookingId },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    res.status(200).json({
      success: true,
      message: 'Demo booking cancelled.',
      booking: result,
    });
  } catch (error) {
    const messages: Record<string, string> = {
      BOOKING_NOT_FOUND: 'Booking not found.',
      NOT_BOOKING_OWNER: 'This booking does not belong to this passenger.',
      BOOKING_NOT_CANCELLABLE: 'This booking cannot be cancelled.',
      SEAT_COUNT_INCONSISTENT: 'Seat count needs administrator review.',
    };

    if (error instanceof Error && messages[error.message]) {
      res.status(400).json({
        success: false,
        message: messages[error.message],
      });
      return;
    }

    console.error('Booking cancellation failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not cancel booking.',
    });
  }
});

// Get booking requests for a driver's rides
router.get('/driver/:driverId', async (req, res) => {
  try {
    const { driverId } = req.params;

    const bookings = await prisma.booking.findMany({
      where: {
        ride: {
          driverId,
        },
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error('Fetching driver requests failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not fetch driver requests.',
    });
  }
});

// Accept or reject a pending booking
router.patch('/:bookingId/decision', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { driverId, decision } = req.body;

    if (
      typeof driverId !== 'string' ||
      !['ACCEPT', 'REJECT'].includes(decision)
    ) {
      res.status(400).json({
        success: false,
        message: 'Valid driver ID and decision are required.',
      });
      return;
    }

    const result = await prisma.$transaction(
      async tx => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: { ride: true },
        });

        if (!booking) {
          throw new Error('BOOKING_NOT_FOUND');
        }

        if (booking.ride.driverId !== driverId) {
          throw new Error('NOT_ASSIGNED_DRIVER');
        }

        if (booking.status !== BookingStatus.PENDING) {
          throw new Error('NOT_PENDING');
        }

        if (decision === 'ACCEPT') {
          const changed = await tx.booking.updateMany({
            where: {
              id: bookingId,
              status: BookingStatus.PENDING,
            },
            data: {
              status: BookingStatus.ACCEPTED,
            },
          });

          if (changed.count !== 1) {
            throw new Error('NOT_PENDING');
          }
        } else {
          const changed = await tx.booking.updateMany({
            where: {
              id: bookingId,
              status: BookingStatus.PENDING,
            },
            data: {
              status: BookingStatus.REJECTED,
            },
          });

          if (changed.count !== 1) {
            throw new Error('NOT_PENDING');
          }

          const released = await tx.ride.updateMany({
            where: {
              id: booking.rideId,
              reservedSeats: {
                gte: booking.seats,
              },
            },
            data: {
              reservedSeats: {
                decrement: booking.seats,
              },
            },
          });

          if (released.count !== 1) {
            throw new Error('SEAT_COUNT_INCONSISTENT');
          }
        }

        return tx.booking.findUnique({
          where: { id: bookingId },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    res.status(200).json({
      success: true,
      message:
        decision === 'ACCEPT'
          ? 'Demo booking accepted.'
          : 'Demo booking rejected.',
      booking: result,
    });
  } catch (error) {
    const messages: Record<string, string> = {
      BOOKING_NOT_FOUND: 'Booking not found.',
      NOT_ASSIGNED_DRIVER: 'This ride does not belong to this driver.',
      NOT_PENDING: 'This booking is no longer pending.',
      SEAT_COUNT_INCONSISTENT: 'Seat count needs administrator review.',
    };

    if (error instanceof Error && messages[error.message]) {
      res.status(400).json({
        success: false,
        message: messages[error.message],
      });
      return;
    }

    console.error('Booking decision failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not process booking decision.',
    });
  }
});

export default router;