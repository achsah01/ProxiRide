
import { Router } from 'express';
import { Prisma, RideStatus, UserRole, BookingStatus } from '@prisma/client';
import prisma from '../config/prisma';

const router = Router();

// Create a demo ride
router.post('/', async (req, res) => {
  try {
    const {
      driverId,
      pickup,
      drop,
      departureTime,
      farePerSeat,
      totalSeats,
    } = req.body;

    if (
      typeof driverId !== 'string' ||
      typeof pickup !== 'string' ||
      typeof drop !== 'string' ||
      !pickup.trim() ||
      !drop.trim() ||
      !Number.isInteger(farePerSeat) ||
      farePerSeat < 0 ||
      !Number.isInteger(totalSeats) ||
      totalSeats < 1 ||
      totalSeats > 8 ||
      typeof departureTime !== 'string' ||
      Number.isNaN(Date.parse(departureTime)) ||
      Date.parse(departureTime) <= Date.now()
    ) {
      res.status(400).json({
        success: false,
        message: 'Please provide valid ride details.',
      });
      return;
    }

    const driver = await prisma.user.findUnique({
      where: { id: driverId },
    });

    if (!driver || driver.role !== UserRole.DRIVER) {
      res.status(400).json({
        success: false,
        message: 'A valid driver account is required.',
      });
      return;
    }

    const ride = await prisma.ride.create({
      data: {
        driverId,
        pickup: pickup.trim(),
        drop: drop.trim(),
        departureTime: new Date(departureTime),
        farePerSeat,
        totalSeats,
      },
    });

    res.status(201).json({
      success: true,
      ride: {
        ...ride,
        availableSeats: ride.totalSeats,
      },
    });
  } catch (error) {
    console.error('Ride creation failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not create ride.',
    });
  }
});

// List upcoming demo rides
router.get('/', async (_req, res) => {
  try {
    const rides = await prisma.ride.findMany({
      where: {
        OR: [
          { status: RideStatus.UPCOMING, departureTime: { gt: new Date() } },
          { status: RideStatus.IN_PROGRESS },
        ],
      },
      include: {
        driver: {
          select: {
            id: true,
            displayName: true,
          },
        },
        bookings: {
          where: {
            status: {
              in: [BookingStatus.PENDING, BookingStatus.ACCEPTED],
            },
          },
          select: {
            seats: true,
          },
        },
      },
      orderBy: {
        departureTime: 'asc',
      },
    });

    const results = rides.map(ride => {
      const reservedSeats = ride.bookings.reduce(
        (total, booking) => total + booking.seats,
        0,
      );

      return {
        id: ride.id,
        driverId: ride.driverId,
        pickup: ride.pickup,
        drop: ride.drop,
        departureTime: ride.departureTime,
        farePerSeat: ride.farePerSeat,
        totalSeats: ride.totalSeats,
        availableSeats: Math.max(0, ride.totalSeats - reservedSeats),
        status: ride.status,
        driver: ride.driver,
      };
    });

    res.status(200).json({
      success: true,
      rides: results,
    });
  } catch (error) {
    console.error('Fetching rides failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not fetch rides.',
    });
  }
});

// Driver lifecycle actions: start, complete, or cancel an owned ride.
router.patch('/:rideId/status', async (req, res) => {
  const { rideId } = req.params;
  const { driverId, status } = req.body ?? {};

  if (typeof driverId !== 'string' ||
      ![RideStatus.IN_PROGRESS, RideStatus.COMPLETED, RideStatus.CANCELLED].includes(status)) {
    res.status(400).json({
      success: false,
      message: 'A driver ID and a supported ride status are required.',
    });
    return;
  }

  try {
    const updatedRide = await prisma.$transaction(async tx => {
      const ride = await tx.ride.findUnique({ where: { id: rideId } });
      if (!ride) throw new Error('RIDE_NOT_FOUND');
      if (ride.driverId !== driverId) throw new Error('NOT_RIDE_OWNER');

      const allowed =
        (ride.status === RideStatus.UPCOMING &&
          (status === RideStatus.IN_PROGRESS || status === RideStatus.CANCELLED)) ||
        (ride.status === RideStatus.IN_PROGRESS &&
          (status === RideStatus.COMPLETED || status === RideStatus.CANCELLED));

      if (!allowed) throw new Error('INVALID_STATUS_TRANSITION');

      if (status === RideStatus.CANCELLED) {
        await tx.booking.updateMany({
          where: {
            rideId,
            status: { in: [BookingStatus.PENDING, BookingStatus.ACCEPTED] },
          },
          data: { status: BookingStatus.CANCELLED },
        });
      }

      if (status === RideStatus.COMPLETED) {
        await tx.booking.updateMany({
          where: { rideId, status: BookingStatus.ACCEPTED },
          data: { status: BookingStatus.COMPLETED },
        });
        await tx.booking.updateMany({
          where: { rideId, status: BookingStatus.PENDING },
          data: { status: BookingStatus.CANCELLED },
        });
      }

      return tx.ride.update({
        where: { id: rideId },
        data: {
          status,
          ...(status === RideStatus.CANCELLED || status === RideStatus.COMPLETED
            ? { reservedSeats: 0 }
            : {}),
        },
      });
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });

    res.status(200).json({
      success: true,
      message: status === RideStatus.IN_PROGRESS
        ? 'Trip started.'
        : status === RideStatus.COMPLETED
          ? 'Trip completed.'
          : 'Ride cancelled.',
      ride: updatedRide,
    });
  } catch (error) {
    const messages: Record<string, string> = {
      RIDE_NOT_FOUND: 'Ride not found.',
      NOT_RIDE_OWNER: 'This ride does not belong to this driver.',
      INVALID_STATUS_TRANSITION: 'This ride cannot move to the requested status.',
    };
    if (error instanceof Error && messages[error.message]) {
      res.status(400).json({ success: false, message: messages[error.message] });
      return;
    }
    console.error('Ride status update failed:', error);
    res.status(500).json({ success: false, message: 'Could not update ride status.' });
  }
});

// Driver's completed and cancelled demo ride history
router.get('/driver/:driverId/history', async (req, res) => {
  try {
    const { driverId } = req.params;

    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!driver || driver.role !== UserRole.DRIVER) {
      res.status(404).json({
        success: false,
        message: 'Driver account not found.',
      });
      return;
    }

    const rides = await prisma.ride.findMany({
      where: {
        driverId,
        status: {
          in: [RideStatus.COMPLETED, RideStatus.CANCELLED],
        },
      },
      include: {
        bookings: {
          select: {
            seats: true,
            status: true,
          },
        },
      },
      orderBy: {
        departureTime: 'desc',
      },
    });

    const results = rides.map(ride => {
      const activeBookings = ride.bookings.filter(
        booking =>
          booking.status === BookingStatus.PENDING ||
          booking.status === BookingStatus.ACCEPTED,
      );

      const reservedSeats = activeBookings.reduce(
        (total, booking) => total + booking.seats,
        0,
      );

      return {
        id: ride.id,
        pickup: ride.pickup,
        drop: ride.drop,
        departureTime: ride.departureTime,
        farePerSeat: ride.farePerSeat,
        totalSeats: ride.totalSeats,
        availableSeats: Math.max(0, ride.totalSeats - reservedSeats),
        status: ride.status,
        bookingCount: ride.bookings.length,
      };
    });

    res.status(200).json({
      success: true,
      rides: results,
    });
  } catch (error) {
    console.error('Fetching driver ride history failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not fetch driver ride history.',
    });
  }
});

export default router;
