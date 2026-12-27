
import type { RoutePoint } from './googleRoutesService';

// Average radius of the Earth in metres.
const EARTH_RADIUS_METERS = 6_371_000;

// Initial matching settings. We can tune these after testing real Chennai routes.
export const ROUTE_MATCH_SETTINGS = {
  pickupRadiusMeters: 500,
  routeCorridorMeters: 150,
  minimumSharedDistanceMeters: 1000,
  sampleIntervalMeters: 50,
};

// Convert degrees into radians.
const toRadians = (degrees: number): number => {
  return (degrees * Math.PI) / 180;
};

// Calculate the straight-line distance between two GPS coordinates.
// This uses the Haversine formula.
export const calculateDistanceMeters = (
  pointA: RoutePoint,
  pointB: RoutePoint,
): number => {
  const latitudeDifference = toRadians(pointB.lat - pointA.lat);
  const longitudeDifference = toRadians(pointB.lng - pointA.lng);

  const latitudeA = toRadians(pointA.lat);
  const latitudeB = toRadians(pointB.lat);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(latitudeA) *
      Math.cos(latitudeB) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle = 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a),
  );

  return EARTH_RADIUS_METERS * centralAngle;
};

// Calculate the direction (bearing) from one GPS point to another.
export const calculateBearing = (
  pointA: RoutePoint,
  pointB: RoutePoint,
): number => {
  const latitudeA = toRadians(pointA.lat);
  const latitudeB = toRadians(pointB.lat);
  const longitudeDifference = toRadians(pointB.lng - pointA.lng);

  const y =
    Math.sin(longitudeDifference) * Math.cos(latitudeB);

  const x =
    Math.cos(latitudeA) * Math.sin(latitudeB) -
    Math.sin(latitudeA) *
      Math.cos(latitudeB) *
      Math.cos(longitudeDifference);

  const bearing = Math.atan2(y, x) * (180 / Math.PI);

  return (bearing + 360) % 360;
};

// Find the smallest difference between two compass bearings.
export const calculateBearingDifference = (
  bearingA: number,
  bearingB: number,
): number => {
  const difference = Math.abs(bearingA - bearingB);

  return Math.min(difference, 360 - difference);
};

export type RouteSample = {
  point: RoutePoint;
  distanceAlongRouteMeters: number;
  segmentBearing: number;
};

// Create a GPS point between two other points.
const interpolatePoint = (
  start: RoutePoint,
  end: RoutePoint,
  fraction: number,
): RoutePoint => {
  return {
    lat: start.lat + (end.lat - start.lat) * fraction,
    lng: start.lng + (end.lng - start.lng) * fraction,
  };
};

// Convert an irregular Google route into evenly spaced GPS samples.
export const sampleRoute = (
  points: RoutePoint[],
  intervalMeters = ROUTE_MATCH_SETTINGS.sampleIntervalMeters,
): RouteSample[] => {
  if (
    points.length < 2 ||
    !Number.isFinite(intervalMeters) ||
    intervalMeters <= 0
  ) {
    return [];
  }

  const samples: RouteSample[] = [];
  let distanceAlongRouteMeters = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];

    const segmentDistance = calculateDistanceMeters(start, end);

    if (segmentDistance < 0.01) {
      continue;
    }

    const segmentBearing = calculateBearing(start, end);

    // Always include the start of the route.
    if (i === 0) {
      samples.push({
        point: start,
        distanceAlongRouteMeters,
        segmentBearing,
      });
    }

    // Add samples at regular distance intervals.
    let distanceInSegment = intervalMeters -
      (distanceAlongRouteMeters % intervalMeters);

    if (
      Math.abs(distanceInSegment - intervalMeters) < 0.01
    ) {
      distanceInSegment = intervalMeters;
    }

    while (distanceInSegment < segmentDistance) {
      const fraction = distanceInSegment / segmentDistance;

      samples.push({
        point: interpolatePoint(start, end, fraction),
        distanceAlongRouteMeters:
          distanceAlongRouteMeters + distanceInSegment,
        segmentBearing,
      });

      distanceInSegment += intervalMeters;
    }

    distanceAlongRouteMeters += segmentDistance;
  }

  // Always include the destination.
  const finalPoint = points[points.length - 1];
  const previousPoint = points[points.length - 2];

  samples.push({
    point: finalPoint,
    distanceAlongRouteMeters,
    segmentBearing: calculateBearing(previousPoint, finalPoint),
  });

  return samples;
};

export type RouteProjection = {
  point: RoutePoint;
  distanceFromRouteMeters: number;
  distanceAlongRouteMeters: number;
  segmentBearing: number;
};

// Convert a GPS point into local metre-based coordinates.
// This is suitable for comparing nearby routes in Chennai.
const toLocalCoordinates = (
  point: RoutePoint,
  reference: RoutePoint,
): { x: number; y: number } => {
  const referenceLatitude = toRadians(reference.lat);

  return {
    x:
      toRadians(point.lng - reference.lng) *
      EARTH_RADIUS_METERS *
      Math.cos(referenceLatitude),
    y:
      toRadians(point.lat - reference.lat) *
      EARTH_RADIUS_METERS,
  };
};

// Find the closest point on a single line segment.
export const projectPointOntoSegment = (
  target: RoutePoint,
  segmentStart: RoutePoint,
  segmentEnd: RoutePoint,
  segmentStartDistanceMeters: number,
): RouteProjection => {
  const start = toLocalCoordinates(segmentStart, target);
  const end = toLocalCoordinates(segmentEnd, target);

  const dx = end.x - start.x;
  const dy = end.y - start.y;

  const segmentLengthSquared = dx * dx + dy * dy;

  let fraction = 0;

  if (segmentLengthSquared > 0) {
    fraction = Math.max(
      0,
      Math.min(
        1,
        -(start.x * dx + start.y * dy) / segmentLengthSquared,
      ),
    );
  }

  const projectedPoint = interpolatePoint(
    segmentStart,
    segmentEnd,
    fraction,
  );

  const projectedCoordinates = toLocalCoordinates(
    projectedPoint,
    target,
  );

  const distanceFromRouteMeters = Math.sqrt(
    projectedCoordinates.x ** 2 +
      projectedCoordinates.y ** 2,
  );

  const segmentDistance = calculateDistanceMeters(
    segmentStart,
    segmentEnd,
  );

  return {
    point: projectedPoint,
    distanceFromRouteMeters,
    distanceAlongRouteMeters:
      segmentStartDistanceMeters + segmentDistance * fraction,
    segmentBearing: calculateBearing(segmentStart, segmentEnd),
  };
};

// Find the closest point anywhere on a route.
export const findClosestPointOnRoute = (
  target: RoutePoint,
  routePoints: RoutePoint[],
): RouteProjection | null => {
  if (routePoints.length < 2) {
    return null;
  }

  let closest: RouteProjection | null = null;
  let distanceAlongRouteMeters = 0;

  for (let i = 0; i < routePoints.length - 1; i++) {
    const start = routePoints[i];
    const end = routePoints[i + 1];

    const segmentDistance = calculateDistanceMeters(start, end);

    if (segmentDistance < 0.01) {
      continue;
    }

    const projection = projectPointOntoSegment(
      target,
      start,
      end,
      distanceAlongRouteMeters,
    );

    if (
      !closest ||
      projection.distanceFromRouteMeters <
        closest.distanceFromRouteMeters
    ) {
      closest = projection;
    }

    distanceAlongRouteMeters += segmentDistance;
  }

  return closest;
};
// Calculate the total road distance along a route.
export const calculateRouteDistanceMeters = (
  points: RoutePoint[],
): number => {
  let totalDistance = 0;

  for (let i = 0; i < points.length - 1; i++) {
    totalDistance += calculateDistanceMeters(
      points[i],
      points[i + 1],
    );
  }

  return totalDistance;
};

// Return a route coordinate at a specified distance from its start.
export const getPointAtRouteDistance = (
  points: RoutePoint[],
  targetDistanceMeters: number,
): RoutePoint | null => {
  if (
    points.length < 2 ||
    !Number.isFinite(targetDistanceMeters) ||
    targetDistanceMeters < 0
  ) {
    return null;
  }

  let distanceAlongRoute = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];

    const segmentDistance = calculateDistanceMeters(
      start,
      end,
    );

    if (
      distanceAlongRoute + segmentDistance >=
      targetDistanceMeters
    ) {
      const fraction = segmentDistance > 0
        ? (targetDistanceMeters - distanceAlongRoute) /
          segmentDistance
        : 0;

      return {
        lat: start.lat + (end.lat - start.lat) * fraction,
        lng: start.lng + (end.lng - start.lng) * fraction,
      };
    }

    distanceAlongRoute += segmentDistance;
  }

  return points[points.length - 1];
};
export type RouteOverlapResult = {
  sharedDistanceMeters: number;
  passengerRouteDistanceMeters: number;
  overlapRatio: number;
  matchedSampleCount: number;
  isSameDirection: boolean;

  // Positions of the longest continuous shared section.
  sharedSectionStartPassengerMeters: number | null;
  sharedSectionEndPassengerMeters: number | null;
  sharedSectionStartDriverMeters: number | null;
  sharedSectionEndDriverMeters: number | null;
};

// Compare a passenger route with a driver's route.
// Compare a passenger route with a driver's route.
export const calculateRouteOverlap = (
  passengerPoints: RoutePoint[],
  driverPoints: RoutePoint[],
): RouteOverlapResult => {
  const passengerSamples = sampleRoute(passengerPoints);

  const passengerRouteDistanceMeters =
    passengerSamples.length > 0
      ? passengerSamples[passengerSamples.length - 1]
          .distanceAlongRouteMeters
      : 0;

  const noMatch: RouteOverlapResult = {
    sharedDistanceMeters: 0,
    passengerRouteDistanceMeters,
    overlapRatio: 0,
    matchedSampleCount: 0,
    isSameDirection: false,
    sharedSectionStartPassengerMeters: null,
    sharedSectionEndPassengerMeters: null,
    sharedSectionStartDriverMeters: null,
    sharedSectionEndDriverMeters: null,
  };

  if (
    passengerSamples.length < 2 ||
    driverPoints.length < 2 ||
    passengerRouteDistanceMeters <= 0
  ) {
    return noMatch;
  }

  let sharedDistanceMeters = 0;
  let matchedSampleCount = 0;
  let previousDriverDistance = -Infinity;
  let previousPassengerDistance = -Infinity;
  let hasDirectionMatch = false;

  // Track the longest continuous shared section.
  let currentSectionStartPassengerMeters: number | null = null;
  let currentSectionStartDriverMeters: number | null = null;
  let currentSectionDistanceMeters = 0;

  let bestSectionDistanceMeters = 0;
  let bestSectionStartPassengerMeters: number | null = null;
  let bestSectionEndPassengerMeters: number | null = null;
  let bestSectionStartDriverMeters: number | null = null;
  let bestSectionEndDriverMeters: number | null = null;

  const finishCurrentSection = () => {
    if (
      currentSectionDistanceMeters > bestSectionDistanceMeters
    ) {
      bestSectionDistanceMeters = currentSectionDistanceMeters;
      bestSectionStartPassengerMeters =
        currentSectionStartPassengerMeters;
      bestSectionEndPassengerMeters = previousPassengerDistance;
      bestSectionStartDriverMeters =
        currentSectionStartDriverMeters;
      bestSectionEndDriverMeters = previousDriverDistance;
    }

    currentSectionStartPassengerMeters = null;
    currentSectionStartDriverMeters = null;
    currentSectionDistanceMeters = 0;
  };

  for (const sample of passengerSamples) {
    const projection = findClosestPointOnRoute(
      sample.point,
      driverPoints,
    );

    if (!projection) {
      finishCurrentSection();
      previousDriverDistance = -Infinity;
      previousPassengerDistance = -Infinity;
      continue;
    }

    const isWithinCorridor =
      projection.distanceFromRouteMeters <=
      ROUTE_MATCH_SETTINGS.routeCorridorMeters;

    const directionDifference = calculateBearingDifference(
      sample.segmentBearing,
      projection.segmentBearing,
    );

    const isSameHeading = directionDifference <= 45;

    const passengerStep =
      previousPassengerDistance === -Infinity
        ? 0
        : sample.distanceAlongRouteMeters -
          previousPassengerDistance;

    const driverStep =
      previousDriverDistance === -Infinity
        ? 0
        : projection.distanceAlongRouteMeters -
          previousDriverDistance;

    const isMovingForward =
      previousDriverDistance === -Infinity ||
      (
        driverStep >= passengerStep * 0.25 &&
        driverStep <= passengerStep * 2.5
      );

    if (
      !isWithinCorridor ||
      !isSameHeading ||
      !isMovingForward
    ) {
      finishCurrentSection();
      previousDriverDistance = -Infinity;
      previousPassengerDistance = -Infinity;
      continue;
    }

    hasDirectionMatch = true;
    matchedSampleCount += 1;

    if (previousPassengerDistance !== -Infinity) {
      if (
        passengerStep > 0 &&
        passengerStep <= ROUTE_MATCH_SETTINGS.sampleIntervalMeters * 1.5
      ) {
        sharedDistanceMeters += passengerStep;
        currentSectionDistanceMeters += passengerStep;
      } else {
        finishCurrentSection();
      }
    }

    if (currentSectionStartPassengerMeters === null) {
      currentSectionStartPassengerMeters =
        sample.distanceAlongRouteMeters;
      currentSectionStartDriverMeters =
        projection.distanceAlongRouteMeters;
    }

    previousDriverDistance = projection.distanceAlongRouteMeters;
    previousPassengerDistance = sample.distanceAlongRouteMeters;
  }

  // Include the final section if the route ends while still matched.
  finishCurrentSection();

const continuousSharedDistanceMeters = bestSectionDistanceMeters;

const overlapRatio = Math.min(
  1,
  continuousSharedDistanceMeters / passengerRouteDistanceMeters,
);

  return {
    sharedDistanceMeters: Math.round(continuousSharedDistanceMeters),
    passengerRouteDistanceMeters:
      Math.round(passengerRouteDistanceMeters),
    overlapRatio: Number(overlapRatio.toFixed(3)),
    matchedSampleCount,
    isSameDirection: hasDirectionMatch,
    sharedSectionStartPassengerMeters:
      bestSectionStartPassengerMeters,
    sharedSectionEndPassengerMeters:
      bestSectionEndPassengerMeters,
    sharedSectionStartDriverMeters:
      bestSectionStartDriverMeters,
    sharedSectionEndDriverMeters:
      bestSectionEndDriverMeters,
  };
};

export type RouteMatchResult = {
  isMatch: boolean;
  rejectionReason: string | null;
  sharedDistanceMeters: number;
  passengerRouteDistanceMeters: number;
  overlapRatio: number;
  pickupDistanceMeters: number;
  matchScore: number;

  sharedSectionStartPassengerMeters: number | null;
  sharedSectionEndPassengerMeters: number | null;
  sharedSectionStartDriverMeters: number | null;
  sharedSectionEndDriverMeters: number | null;
};

export const evaluateRouteMatch = (
  passengerPickup: RoutePoint,
  passengerRoute: RoutePoint[],
  driverPickup: RoutePoint,
  driverRoute: RoutePoint[],
): RouteMatchResult => {
  const pickupDistanceMeters = Math.round(
    calculateDistanceMeters(passengerPickup, driverPickup),
  );

  const overlap = calculateRouteOverlap(
    passengerRoute,
    driverRoute,
  );

const result: RouteMatchResult = {
  isMatch: false,
  rejectionReason: null as string | null,
  sharedDistanceMeters: overlap.sharedDistanceMeters,
  passengerRouteDistanceMeters:
    overlap.passengerRouteDistanceMeters,
  overlapRatio: overlap.overlapRatio,
  pickupDistanceMeters,
  matchScore: 0,

  sharedSectionStartPassengerMeters:
    overlap.sharedSectionStartPassengerMeters,
  sharedSectionEndPassengerMeters:
    overlap.sharedSectionEndPassengerMeters,
  sharedSectionStartDriverMeters:
    overlap.sharedSectionStartDriverMeters,
  sharedSectionEndDriverMeters:
    overlap.sharedSectionEndDriverMeters,
};

  if (
    pickupDistanceMeters >
    ROUTE_MATCH_SETTINGS.pickupRadiusMeters
  ) {
    result.rejectionReason =
      'Driver pickup is too far from passenger pickup.';
    return result;
  }

  if (!overlap.isSameDirection) {
    result.rejectionReason =
      'Driver and passenger are not travelling in the same direction.';
    return result;
  }

  if (
    overlap.sharedDistanceMeters <
    ROUTE_MATCH_SETTINGS.minimumSharedDistanceMeters
  ) {
    result.rejectionReason =
      'Not enough shared road distance.';
    return result;
  }

  result.isMatch = true;
  result.matchScore = Number(
    (overlap.overlapRatio * 100).toFixed(1),
  );

  return result;
};


export type DestinationCompatibilityResult = {
  isCompatible: boolean;
  isAfterPickup: boolean;
  distanceFromDriverRouteMeters: number;
  passengerDestinationPositionMeters: number | null;
  driverRouteRemainingMeters: number | null;
  destinationScore: number;
};



export const evaluateDestinationCompatibility = (
  passengerDestination: RoutePoint,
  driverRoute: RoutePoint[],
  driverPickupPositionMeters = 0,
): DestinationCompatibilityResult => {
  const projection = findClosestPointOnRoute(
    passengerDestination,
    driverRoute,
  );

  const noMatch: DestinationCompatibilityResult = {
    isCompatible: false,
    isAfterPickup: false,
    distanceFromDriverRouteMeters: Infinity,
    passengerDestinationPositionMeters: null,
    driverRouteRemainingMeters: null,
    destinationScore: 0,
  };

  if (!projection || driverRoute.length < 2) {
    return noMatch;
  }

  const driverRouteDistanceMeters = driverRoute
    .slice(1)
    .reduce((total, point, index) => {
      return total + calculateDistanceMeters(
        driverRoute[index],
        point,
      );
    }, 0);

  const distanceFromDriverRouteMeters = Math.round(
    projection.distanceFromRouteMeters,
  );

  const passengerDestinationPositionMeters = Math.round(
    projection.distanceAlongRouteMeters,
  );

  const driverRouteRemainingMeters = Math.max(
    0,
    Math.round(
      driverRouteDistanceMeters -
      projection.distanceAlongRouteMeters,
    ),
  );

  const isAfterPickup =
    projection.distanceAlongRouteMeters >
    driverPickupPositionMeters + 1;

  const isCompatible =
    distanceFromDriverRouteMeters <= 500 &&
    isAfterPickup;

  const destinationScore = isCompatible
    ? Number(
        Math.max(
          0,
          1 - distanceFromDriverRouteMeters / 500,
        ).toFixed(3),
      )
    : 0;

  return {
    isCompatible,
    isAfterPickup,
    distanceFromDriverRouteMeters,
    passengerDestinationPositionMeters,
    driverRouteRemainingMeters,
    destinationScore,
  };
};


export type CompleteRouteMatchResult = RouteMatchResult & {
  destinationDistanceMeters: number;
  driverRouteRemainingMeters: number | null;
  destinationScore: number;
};

export const evaluateCompleteRouteMatch = (
  passengerPickup: RoutePoint,
  passengerDestination: RoutePoint,
  passengerRoute: RoutePoint[],
  driverPickup: RoutePoint,
  driverRoute: RoutePoint[],
): CompleteRouteMatchResult => {
  const baseMatch = evaluateRouteMatch(
    passengerPickup,
    passengerRoute,
    driverPickup,
    driverRoute,
  );

const driverPickupProjection = findClosestPointOnRoute(
  driverPickup,
  driverRoute,
);

const driverPickupPositionMeters =
  driverPickupProjection?.distanceAlongRouteMeters ?? 0;

const destination = evaluateDestinationCompatibility(
  passengerDestination,
  driverRoute,
  driverPickupPositionMeters,
);

  const result: CompleteRouteMatchResult = {
    ...baseMatch,
    destinationDistanceMeters:
      destination.distanceFromDriverRouteMeters,
    driverRouteRemainingMeters:
      destination.driverRouteRemainingMeters,
    destinationScore: destination.destinationScore,
  };

  if (!baseMatch.isMatch) {
    return result;
  }

if (
  destination.distanceFromDriverRouteMeters > 500
) {
  result.isMatch = false;
  result.rejectionReason =
    'Passenger destination is too far from the driver route.';
  result.matchScore = 0;
  return result;
}

if (!destination.isAfterPickup) {
  result.isMatch = false;
  result.rejectionReason =
    'Passenger destination is not ahead of the driver pickup.';
  result.matchScore = 0;
  return result;
}

  result.matchScore = Number(
    (
      baseMatch.overlapRatio * 0.60 * 100 +
      destination.destinationScore * 0.40 * 100
    ).toFixed(1),
  );

  return result;
};
