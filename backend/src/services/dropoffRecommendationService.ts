
import {
  calculateDistanceMeters,
  calculateRouteDistanceMeters,
  findClosestPointOnRoute,
  getPointAtRouteDistance,
  ROUTE_MATCH_SETTINGS,
} from './routeMatchingService';

import type { RoutePoint } from './googleRoutesService';

import {
  searchNearbyPlaces,
  type NearbyPlace,
  type PlacePoint,
} from './googlePlacesService';

// Limit Google Places API usage.
const MAX_SEARCH_POINTS = 4;
const SEARCH_RADIUS_METERS = 750;
const MIN_SEARCH_SPACING_METERS = 1000;
// Do not recommend stops too close to the passenger's pickup.
const MIN_DROPOFF_DISTANCE_FROM_PICKUP_METERS = 500;

// Treat stops within 150 metres as geographically duplicated.
const MIN_DISTANCE_BETWEEN_RECOMMENDATIONS_METERS = 150;
// A place must be within this distance of the actual road route.
const MAX_DISTANCE_FROM_ROUTE_METERS =
  ROUTE_MATCH_SETTINGS.routeCorridorMeters;

// Only recommend identifiable public transport locations.
const ALLOWED_DROPOFF_TYPES = new Set([
  'bus_stop',
  'bus_station',
  'subway_station',
  'train_station',
]);

export type SharedRouteSection = {
  startDistanceMeters: number;
  endDistanceMeters: number;
};

const isSuitableDropoff = (place: NearbyPlace): boolean => {
  const placeTypes = new Set([
    ...(place.primaryType ? [place.primaryType] : []),
    ...place.types,
  ]);

  return [...ALLOWED_DROPOFF_TYPES].some(
    (type) => placeTypes.has(type),
  );
};

// Generate a small number of search coordinates along the shared section.
const generateSearchPoints = (
  routePoints: RoutePoint[],
  section: SharedRouteSection,
): PlacePoint[] => {
  const totalRouteDistance =
    calculateRouteDistanceMeters(routePoints);

  const start = Math.max(0, section.startDistanceMeters);
  const end = Math.min(
    totalRouteDistance,
    section.endDistanceMeters,
  );

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return [];
  }

  const sectionLength = end - start;

  const searchPointCount = Math.min(
    MAX_SEARCH_POINTS,
    Math.max(
      1,
      Math.floor(sectionLength / MIN_SEARCH_SPACING_METERS) + 1,
    ),
  );

  const points: PlacePoint[] = [];

  for (let i = 0; i < searchPointCount; i++) {
    const distance = searchPointCount === 1
      ? (start + end) / 2
      : start +
        (sectionLength * i) / (searchPointCount - 1);

    const point = getPointAtRouteDistance(
      routePoints,
      distance,
    );

    if (point) {
      points.push(point);
    }
  }

  return points;
};

// Keep only places that are genuinely close to the shared road section.
export const filterPlacesAlongSharedRoute = (
  places: NearbyPlace[],
  passengerRoute: RoutePoint[],
  section: SharedRouteSection,
): NearbyPlace[] => {
  // Google Routes starts the passenger route at their pickup.
  const pickupLocation = passengerRoute[0];

  if (!pickupLocation) {
    return [];
  }

  const validPlaces = places
    .filter(isSuitableDropoff)
    .map((place) => {
      const projection = findClosestPointOnRoute(
        place.location,
        passengerRoute,
      );

      const distanceFromPickupMeters =
        calculateDistanceMeters(
          place.location,
          pickupLocation,
        );

      return {
        place,
        projection,
        distanceFromPickupMeters,
      };
    })
    .filter(
      (result) =>
        result.projection !== null &&
        result.projection.distanceFromRouteMeters <=
          MAX_DISTANCE_FROM_ROUTE_METERS &&
        result.projection.distanceAlongRouteMeters >=
          section.startDistanceMeters &&
        result.projection.distanceAlongRouteMeters <=
          section.endDistanceMeters &&
        result.distanceFromPickupMeters >
          MIN_DROPOFF_DISTANCE_FROM_PICKUP_METERS,
    )
    .sort(
      (a, b) =>
        a.projection!.distanceAlongRouteMeters -
        b.projection!.distanceAlongRouteMeters,
    );

  const uniquePlaces: NearbyPlace[] = [];
  const seenIds = new Set<string>();

  for (const result of validPlaces) {
    const place = result.place;

    if (seenIds.has(place.id)) {
      continue;
    }

    const isNearbyDuplicate = uniquePlaces.some(
      (existingPlace) =>
        calculateDistanceMeters(
          existingPlace.location,
          place.location,
        ) < MIN_DISTANCE_BETWEEN_RECOMMENDATIONS_METERS,
    );

    if (isNearbyDuplicate) {
      continue;
    }

    seenIds.add(place.id);
    uniquePlaces.push(place);
  }

  return uniquePlaces;
};
// Find suitable public transport locations along the shared section.
export const findDropoffRecommendations = async (
  passengerRoute: RoutePoint[],
  sharedSection: SharedRouteSection,
): Promise<NearbyPlace[]> => {
  const searchPoints = generateSearchPoints(
    passengerRoute,
    sharedSection,
  );

  if (searchPoints.length === 0) {
    return [];
  }

  // Search sequentially to limit simultaneous API requests.
  const searchResults: NearbyPlace[] = [];

  for (const point of searchPoints) {
    const places = await searchNearbyPlaces(
      point,
      SEARCH_RADIUS_METERS,
    );

    searchResults.push(...places);
  }

  return filterPlacesAlongSharedRoute(
    searchResults,
    passengerRoute,
    sharedSection,
  );
};
