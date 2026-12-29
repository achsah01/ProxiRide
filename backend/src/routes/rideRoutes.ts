
import { Router } from 'express';
import prisma from '../config/prisma';
import {
  calculateGoogleRoutes,
  decodePolyline,
  RouteServiceError,
} from '../services/googleRoutesService';
import { evaluateCompleteRouteMatch } from '../services/routeMatchingService';
import { PlacesServiceError } from '../services/googlePlacesService';
import {
  findDropoffRecommendations,
} from '../services/dropoffRecommendationService';
import { HttpError, requireId } from '../services/httpError';
import { toDriverBooking } from '../services/bookingView';
import {
  closeBooking,
  expireStaleRequests,
  serializable,
} from '../services/bookingLifecycle';
import {
  TRIP_RULES,
  calculateProportionalFare,
  canDriverStart,
  measureTrip,
} from '../services/tripRules';

const router = Router();

// POST /api/rides
// Create a new ride and save its Google road-route geometry.
// Demo identity check only; not authentication.
router.post('/', async (req, res) => {
  try {
    const {
      driverId,
      pickup,
      drop,
      departureTime,
      farePerSeat,
      totalSeats,
    } = req.body ?? {};

    if (
      typeof driverId !== 'string' ||
      !driverId.trim() ||
      typeof pickup !== 'string' ||
      !pickup.trim() ||
      typeof drop !== 'string' ||
      !drop.trim() ||
      pickup.trim().length > 300 ||
      drop.trim().length > 300 ||
      // eslint-disable-next-line no-control-regex -- Reject control characters in user-supplied addresses.
      /[\u0000-\u001f]/.test(pickup + drop) ||
      typeof departureTime !== 'string' ||
      !Number.isInteger(farePerSeat) ||
      farePerSeat <= 0 ||
      !Number.isInteger(totalSeats) ||
      totalSeats <= 0 ||
      totalSeats > TRIP_RULES.maxSeatsPerRide
    ) {
      res.status(400).json({
        success: false,
        message:
          'Driver, valid pickup and drop addresses, departure time, positive fare, and positive seat count are required.',
      });
      return;
    }

    const parsedDepartureTime = new Date(departureTime);

    if (
      Number.isNaN(parsedDepartureTime.getTime()) ||
      parsedDepartureTime <= new Date()
    ) {
      res.status(400).json({
        success: false,
        message: 'Departure time must be a valid future date and time.',
      });
      return;
    }

    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      select: { id: true, role: true },
    });

    if (!driver || driver.role !== 'DRIVER') {
      res.status(404).json({
        success: false,
        message: 'Driver profile not found.',
      });
      return;
    }

    // Calculate the actual road route before publishing the ride.
    const routeResult = await calculateGoogleRoutes(
      pickup.trim(),
      drop.trim(),
    );

    // Save the recommended route. Alternative routes remain available
    // through the individual route-preview endpoint.
    const recommendedRoute = routeResult.routes[0];

    const ride = await prisma.ride.create({
      data: {
        driverId: driver.id,
        pickup: pickup.trim(),
        drop: drop.trim(),
        departureTime: parsedDepartureTime,
        farePerSeat,
        totalSeats,
        routePolyline: recommendedRoute.encodedPolyline,
        routeDistanceMeters: recommendedRoute.distanceMeters,
        routeDurationSeconds:
          recommendedRoute.estimatedDurationSeconds ??
          recommendedRoute.normalDurationSeconds,
        routeProvider: 'Google Routes API',
      },
      include: {
        driver: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
      },
    });

    // Do not expose internal seat counts or encoded route geometry.
const rideData = Object.fromEntries(
  Object.entries(ride).filter(
    ([key]) => key !== 'routePolyline' && key !== 'reservedSeats',
  ),
);
    res.status(201).json({
      success: true,
      message: 'Ride published successfully.',
      ride: {
        ...rideData,
        availableSeats: ride.totalSeats - ride.reservedSeats,
      },
    });
  } catch (error) {
    if (error instanceof RouteServiceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error('Ride creation failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not publish the ride.',
    });
  }
});

// POST /api/rides/search-overlap
// Find upcoming driver rides that share the passenger's road route.
router.post('/search-overlap', async (req, res) => {
  try {
    const { pickup, drop } = req.body ?? {};

    // Validate the passenger's requested addresses.
    if (
      typeof pickup !== 'string' ||
      !pickup.trim() ||
      typeof drop !== 'string' ||
      !drop.trim() ||
      pickup.trim().length > 300 ||
      drop.trim().length > 300 ||
      // eslint-disable-next-line no-control-regex -- Reject control characters in addresses.
      /[\u0000-\u001f]/.test(pickup + drop)
    ) {
      res.status(400).json({
        success: false,
        message: 'Valid pickup and destination addresses are required.',
      });
      return;
    }

    // Calculate the passenger's actual Google road route.
    const passengerRouteResult = await calculateGoogleRoutes(
      pickup.trim(),
      drop.trim(),
    );

    const passengerRoute = passengerRouteResult.routes[0];

    if (!passengerRoute || passengerRoute.points.length < 2) {
      res.status(404).json({
        success: false,
        message: 'Could not calculate a usable passenger route.',
      });
      return;
    }

    // The first and last route points represent the passenger's
    // requested pickup and destination on the calculated road route.
    const passengerPickupPoint = passengerRoute.points[0];
    const passengerDestinationPoint =
      passengerRoute.points[passengerRoute.points.length - 1];

    // Retrieve upcoming rides that have stored route geometry.
    // Seat availability is checked below because Prisma cannot
    // directly compare two columns in this ordinary filter.
    const candidateRides = await prisma.ride.findMany({
      where: {
        status: 'UPCOMING',
        departureTime: { gte: new Date() },
        routePolyline: { not: null },
        routeDistanceMeters: { not: null },
      },
      include: {
        driver: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
      },
      orderBy: {
        departureTime: 'asc',
      },
      take: 200,
    });

    const matches = [];

    for (const ride of candidateRides) {
      // Ignore rides that no longer have available seats.
      if (ride.reservedSeats >= ride.totalSeats) {
        continue;
      }

      if (!ride.routePolyline) {
        continue;
      }

      try {
        // Decode the driver's saved Google road route.
        const driverRoute = decodePolyline(ride.routePolyline);

        if (driverRoute.length < 2) {
          continue;
        }

        // Compare the passenger's and driver's complete road routes.
        const match = evaluateCompleteRouteMatch(
          passengerPickupPoint,
          passengerDestinationPoint,
          passengerRoute.points,
          driverRoute[0],
          driverRoute,
        );

        if (!match.isMatch) {
          continue;
        }

        const trip = measureTrip(
          passengerPickupPoint,
          passengerDestinationPoint,
          driverRoute,
          TRIP_RULES.maxDestinationOffsetMeters,
        );
        if (!trip) {
          continue;
        }

        // Do not expose the full encoded route geometry or internal seat count.
const rideData = Object.fromEntries(
  Object.entries(ride).filter(
    ([key]) => key !== 'routePolyline' && key !== 'reservedSeats',
  ),
);        matches.push({
          ...rideData,
          departureTime: ride.departureTime,
          availableSeats: ride.totalSeats - ride.reservedSeats,
          estimatedFare: calculateProportionalFare(
            ride.farePerSeat,
            trip.travelledMeters,
            trip.rideMeters,
          ),
          travelledMeters: trip.travelledMeters,
          rideMeters: trip.rideMeters,
          match: {
            score: match.matchScore,
            sharedDistanceMeters: match.sharedDistanceMeters,
            passengerRouteDistanceMeters:
              match.passengerRouteDistanceMeters,
            overlapRatio: match.overlapRatio,
            pickupDistanceMeters: match.pickupDistanceMeters,
            destinationDistanceMeters:
              match.destinationDistanceMeters,
            driverRouteRemainingMeters:
              match.driverRouteRemainingMeters,
            sharedSectionStartPassengerMeters:
              match.sharedSectionStartPassengerMeters,
            sharedSectionEndPassengerMeters:
              match.sharedSectionEndPassengerMeters,
            sharedSectionStartDriverMeters:
              match.sharedSectionStartDriverMeters,
            sharedSectionEndDriverMeters:
              match.sharedSectionEndDriverMeters,
          },
        });
      } catch (geometryError) {
        // One malformed driver's route should not stop the whole search.
        console.error(
          `Skipping ride ${ride.id} because its route geometry is invalid:`,
          geometryError,
        );
      }
    }

    // Highest match score first. Departure time breaks equal-score ties.
    matches.sort((a, b) => {
      const scoreDifference = b.match.score - a.match.score;

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return (
        new Date(a.departureTime).getTime() -
        new Date(b.departureTime).getTime()
      );
    });

    res.status(200).json({
      success: true,
      message: 'Route-based ride search completed.',
      passengerRoute: {
        pickup: passengerRouteResult.pickup,
        drop: passengerRouteResult.drop,
        distanceMeters: passengerRoute.distanceMeters,
        durationSeconds:
          passengerRoute.estimatedDurationSeconds ??
          passengerRoute.normalDurationSeconds,
      },
      totalMatches: matches.length,
      matches,
    });
  } catch (error) {
    if (error instanceof RouteServiceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error('Route-based ride search failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not search for matching rides.',
    });
  }
});

// POST /api/rides/dropoff-recommendations/:rideId
// Find public transport drop-off locations along a selected shared route.
router.post('/dropoff-recommendations/:rideId', async (req, res) => {
  try {
    const { rideId } = req.params;
    const { pickup, drop } = req.body ?? {};

    // Validate the passenger's requested journey.
    if (
      typeof rideId !== 'string' ||
      !rideId.trim() ||
      typeof pickup !== 'string' ||
      !pickup.trim() ||
      typeof drop !== 'string' ||
      !drop.trim() ||
      pickup.trim().length > 300 ||
      drop.trim().length > 300 ||
      // eslint-disable-next-line no-control-regex -- Reject control characters in addresses.
      /[\u0000-\u001f]/.test(pickup + drop)
    ) {
      res.status(400).json({
        success: false,
        message: 'A valid ride ID, pickup, and destination are required.',
      });
      return;
    }

    // Retrieve the selected driver's saved route.
    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
      select: {
        id: true,
        status: true,
        departureTime: true,
        totalSeats: true,
        reservedSeats: true,
        routePolyline: true,
        farePerSeat: true,
      },
    });

    if (!ride || !ride.routePolyline) {
      res.status(404).json({
        success: false,
        message: 'Selected ride or its route was not found.',
      });
      return;
    }

    if (
      ride.status !== 'UPCOMING' ||
      ride.departureTime <= new Date() ||
      ride.reservedSeats >= ride.totalSeats
    ) {
      res.status(409).json({
        success: false,
        message: 'This ride is no longer available.',
      });
      return;
    }

    // Recalculate the passenger's road route.
    const passengerRouteResult = await calculateGoogleRoutes(
      pickup.trim(),
      drop.trim(),
    );

    const passengerRoute = passengerRouteResult.routes[0];

    if (!passengerRoute || passengerRoute.points.length < 2) {
      res.status(404).json({
        success: false,
        message: 'Could not calculate a usable passenger route.',
      });
      return;
    }

    // Decode the selected driver's saved road route.
    const driverRoute = decodePolyline(ride.routePolyline);

    if (driverRoute.length < 2) {
      res.status(400).json({
        success: false,
        message: 'The selected ride has invalid route geometry.',
      });
      return;
    }

    // Verify that the passenger and driver still have a valid route match.
    const match = evaluateCompleteRouteMatch(
      passengerRoute.points[0],
      passengerRoute.points[passengerRoute.points.length - 1],
      passengerRoute.points,
      driverRoute[0],
      driverRoute,
    );

    if (!match.isMatch) {
      res.status(409).json({
        success: false,
        message: 'The selected ride no longer matches this passenger route.',
        reason: match.rejectionReason,
      });
      return;
    }

    // The shared-section boundaries are measured along the passenger route.
    const sectionStart = match.sharedSectionStartPassengerMeters;
    const sectionEnd = match.sharedSectionEndPassengerMeters;

    if (
      sectionStart === null ||
      sectionEnd === null ||
      sectionEnd <= sectionStart
    ) {
      res.status(422).json({
        success: false,
        message: 'Could not identify the shared road section.',
      });
      return;
    }

    const pickupPoint = passengerRoute.points[0];
    const destinationPoint =
      passengerRoute.points[passengerRoute.points.length - 1];
    const price = (point: { lat: number; lng: number }, maxOffset: number) => {
      const trip = measureTrip(pickupPoint, point, driverRoute, maxOffset);
      return trip && {
        distanceMeters: trip.travelledMeters,
        rideMeters: trip.rideMeters,
        fare: calculateProportionalFare(
          ride.farePerSeat,
          trip.travelledMeters,
          trip.rideMeters,
        ),
      };
    };

    const destinationPrice = price(
      destinationPoint,
      TRIP_RULES.maxDestinationOffsetMeters,
    );
    if (!destinationPrice) {
      res.status(409).json({
        success: false,
        message: 'Your destination is not on this ride’s route.',
      });
      return;
    }

    // Public transport stops are optional extras: if Google Places fails,
    // the passenger can still book to her own destination.
    let recommendations: object[] = [];
    let recommendationsError: string | null = null;
    try {
      const places = await findDropoffRecommendations(passengerRoute.points, {
        startDistanceMeters: sectionStart,
        endDistanceMeters: sectionEnd,
      });
      recommendations = places.flatMap(place => {
        const priced = price(place.location, TRIP_RULES.maxStopOffsetMeters);
        return priced ? [{ ...place, ...priced }] : [];
      });
    } catch (placesError) {
      if (!(placesError instanceof PlacesServiceError)) throw placesError;
      recommendationsError = placesError.message;
    }

    res.status(200).json({
      success: true,
      message: 'Drop-off recommendations retrieved.',
      rideId: ride.id,
      sharedSection: {
        startDistanceMeters: sectionStart,
        endDistanceMeters: sectionEnd,
        lengthMeters: sectionEnd - sectionStart,
      },
      destinationOption: { name: drop.trim(), ...destinationPrice },
      totalRecommendations: recommendations.length,
      recommendations,
      recommendationsError,
    });
  } catch (error) {
    if (error instanceof RouteServiceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error('Drop-off recommendation search failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not retrieve drop-off recommendations.',
    });
  }
});

// GET /api/rides
// List upcoming rides that still have seats available.
router.get('/', async (_req, res) => {
  try {
    const rides = await prisma.ride.findMany({
      where: {
        status: 'UPCOMING',
        departureTime: { gte: new Date() },
      },
      include: {
        driver: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
      },
      orderBy: { departureTime: 'asc' },
    });

    const availableRides = rides
      .filter(ride => ride.totalSeats > ride.reservedSeats)
      .map(ride => {
const rideData = Object.fromEntries(
  Object.entries(ride).filter(
    ([key]) => key !== 'routePolyline' && key !== 'reservedSeats',
  ),
);
        return {
          ...rideData,
          availableSeats: ride.totalSeats - ride.reservedSeats,
        };
      });

    res.status(200).json({
      success: true,
      rides: availableRides,
    });
  } catch (error) {
    console.error('Fetching rides failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not retrieve rides.',
    });
  }
});

// GET /api/rides/driver/:driverId/active
// Rides the driver still has to run, including ones past departure time.
router.get('/driver/:driverId/active', async (req, res) => {
  await expireStaleRequests();
  const rides = await prisma.ride.findMany({
    where: {
      driverId: req.params.driverId,
      status: { in: ['UPCOMING', 'IN_PROGRESS'] },
    },
    include: {
      bookings: {
        where: { status: { in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'] } },
        include: { passenger: { select: { displayName: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { departureTime: 'asc' },
  });

  res.status(200).json({
    success: true,
    rides: rides.map(({ routePolyline: _polyline, reservedSeats, bookings, ...ride }) => ({
      ...ride,
      availableSeats: ride.totalSeats - reservedSeats,
      canStart: canDriverStart(ride.departureTime),
      pendingCount: bookings.filter(b => b.status === 'PENDING').length,
      passengers: bookings.filter(b => b.status !== 'PENDING').map(toDriverBooking),
    })),
  });
});

const findOwnRide = async (rideId: string, body: unknown) => {
  const driverId = requireId((body as { driverId?: unknown })?.driverId, 'Driver ID');
  const ride = await prisma.ride.findUnique({ where: { id: rideId } });
  if (!ride || ride.driverId !== driverId) {
    throw new HttpError(404, 'Ride not found for this driver.');
  }
  return ride;
};

// PATCH /api/rides/:rideId/cancel
// Only before anyone has boarded. Every open booking is cancelled with it.
router.patch('/:rideId/cancel', async (req, res) => {
  const ride = await findOwnRide(req.params.rideId, req.body);

  await prisma.$transaction(async transaction => {
    const cancelled = await transaction.ride.updateMany({
      where: { id: ride.id, status: 'UPCOMING' },
      data: { status: 'CANCELLED' },
    });
    if (cancelled.count !== 1) throw new HttpError(409, 'This ride can no longer be cancelled.');

    const open = await transaction.booking.findMany({
      where: { rideId: ride.id, status: { in: ['PENDING', 'ACCEPTED'] } },
    });
    for (const booking of open) {
      await closeBooking(transaction, booking, 'CANCELLED', 'DRIVER', ride.driverId, 'The ride was cancelled.');
    }
  }, serializable);

  res.status(200).json({ success: true, message: 'Ride cancelled.' });
});

// GET /api/rides/driver/:driverId/history
// Return completed and cancelled rides for a driver.
router.get('/driver/:driverId/history', async (req, res) => {
  try {
    const { driverId } = req.params;

    const rides = await prisma.ride.findMany({
      where: {
        driverId,
        status: { in: ['COMPLETED', 'CANCELLED'] },
      },
      include: {
        bookings: {
          where: { status: 'COMPLETED' },
          include: { passenger: { select: { displayName: true } } },
        },
      },
      orderBy: { departureTime: 'desc' },
    });

    const history = rides.map(ride => {
      const rideData = Object.fromEntries(
        Object.entries(ride).filter(
          ([key]) =>
            key !== 'reservedSeats' &&
            key !== 'routePolyline' &&
            key !== 'bookings',
        ),
      );

      return {
        ...rideData,
        availableSeats: ride.totalSeats - ride.reservedSeats,
        passengers: ride.bookings.map(booking => ({
          id: booking.id,
          name: booking.passenger.displayName,
          dropoff: booking.approvedDropoff,
          distanceMeters: booking.passengerDistanceMeters,
          fare: booking.passengerFare,
        })),
        totalFare: ride.bookings.reduce((sum, b) => sum + (b.passengerFare ?? 0), 0),
      };
    });

    res.status(200).json({
      success: true,
      rides: history,
    });
  } catch (error) {
    console.error('Fetching driver ride history failed:', error);

    res.status(500).json({
      success: false,
      message: 'Could not retrieve driver ride history.',
    });
  }
});

export default router;
