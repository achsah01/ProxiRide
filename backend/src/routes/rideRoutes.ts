import { Router } from 'express';
import { RideStatus, UserRole, BookingStatus } from '@prisma/client';
import prisma from '../config/prisma';

const router = Router();

const normalizeCampusLocation = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isWccCampus = (value: string) => {
  const normalized = normalizeCampusLocation(value);
  return (
    normalized === 'wcc campus' ||
    normalized === 'womens christian college'
  );
};

// Create a demo ride. Publishing remains disabled in the client until review.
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

    if (!isWccCampus(pickup) && !isWccCampus(drop)) {
      res.status(400).json({
        success: false,
        message: 'A demo ride must include WCC Campus as pickup or drop.',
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
        status: RideStatus.UPCOMING,
        departureTime: { gt: new Date() },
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

    const results = rides
      .filter(ride => isWccCampus(ride.pickup) || isWccCampus(ride.drop))
      .map(ride => {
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

    const results = rides
      .filter(ride => isWccCampus(ride.pickup) || isWccCampus(ride.drop))
      .map(ride => {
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
