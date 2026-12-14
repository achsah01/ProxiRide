import type { Ride } from '../../../types/ride';

/**
 * ProxiRide route-matching showcase.
 * All offers, coordinates and schedules are fixed fictional demo fixtures.
 * Geometry uses straight-line geodesic approximations, not road routing.
 */

type Point = { lat: number; lon: number };
type DemoOffer = {
  ride: Ride;
  path: Point[];
};

const POINTS: Record<string, Point> = {
  'wcc campus': { lat: 13.0691, lon: 80.2487 },
  'government museum egmore': { lat: 13.0694, lon: 80.2570 },
  'marina beach': { lat: 13.0500, lon: 80.2824 },
  'guindy national park': { lat: 13.0067, lon: 80.2206 },
  't nagar': { lat: 13.0418, lon: 80.2341 },
  'egmore station': { lat: 13.0732, lon: 80.2609 },
  'nungambakkam': { lat: 13.0569, lon: 80.2425 },
  'lighthouse': { lat: 13.0358, lon: 80.2785 },
  'saidapet': { lat: 13.0213, lon: 80.2231 },
  'nandanam': { lat: 13.0338, lon: 80.2400 },
};

const aliases: Record<string, string> = {
  'wcc': 'wcc campus',
  'womens christian college': 'wcc campus',
  'womens christian college campus': 'wcc campus',
  'egmore museum': 'government museum egmore',
  'government museum': 'government museum egmore',
  'tnagar': 't nagar',
};

const normalize = (value: string) =>
  value.normalize('NFKD').toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim().replace(/\s+/g, ' ');

const canonical = (value: string) => {
  const key = normalize(value);
  return aliases[key] ?? key;
};

const DEMO_OFFERS: DemoOffer[] = [
  {
    ride: {
      id: 'sample-wcc-egmore',
      driverName: 'Sample Driver A',
      pickup: 'WCC Campus',
      drop: 'Government Museum, Egmore',
      departureTime: '2027-01-12T09:00:00+05:30',
      farePerSeat: 0, totalSeats: 2, availableSeats: 2,
      status: 'upcoming', isDemo: true,
    },
    path: [POINTS['wcc campus'], POINTS.nungambakkam, POINTS['egmore station'], POINTS['government museum egmore']],
  },
  {
    ride: {
      id: 'sample-wcc-marina',
      driverName: 'Sample Driver B',
      pickup: 'WCC Campus',
      drop: 'Marina Beach',
      departureTime: '2027-01-12T10:30:00+05:30',
      farePerSeat: 0, totalSeats: 3, availableSeats: 3,
      status: 'upcoming', isDemo: true,
    },
    path: [POINTS['wcc campus'], POINTS.nungambakkam, POINTS.lighthouse, POINTS['marina beach']],
  },
  {
    ride: {
      id: 'sample-t-nagar-wcc',
      driverName: 'Sample Driver C',
      pickup: 'T. Nagar',
      drop: 'WCC Campus',
      departureTime: '2027-01-12T11:15:00+05:30',
      farePerSeat: 0, totalSeats: 2, availableSeats: 2,
      status: 'upcoming', isDemo: true,
    },
    path: [POINTS['t nagar'], POINTS.nandanam, POINTS['wcc campus']],
  },
  {
    ride: {
      id: 'sample-wcc-guindy',
      driverName: 'Sample Driver D',
      pickup: 'WCC Campus',
      drop: 'Guindy National Park',
      departureTime: '2027-01-12T12:00:00+05:30',
      farePerSeat: 0, totalSeats: 1, availableSeats: 1,
      status: 'upcoming', isDemo: true,
    },
    path: [POINTS['wcc campus'], POINTS.nandanam, POINTS.saidapet, POINTS['guindy national park']],
  },
];

export type DemoRideMatch = {
  ride: Ride;
  score: number;
  reason: string;
  metrics: {
    pickupDistanceKm: number;
    dropDistanceKm: number;
    routeOverlapPercent: number;
    estimatedDetourPercent: number;
    departureDifferenceMinutes: number;
  };
};

const toRad = (value: number) => value * Math.PI / 180;

const distanceKm = (a: Point, b: Point) => {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const pathLengthKm = (path: Point[]) =>
  path.slice(1).reduce((sum, point, index) => sum + distanceKm(path[index], point), 0);

const distanceToSegmentKm = (point: Point, start: Point, end: Point) => {
  const meanLat = toRad((start.lat + end.lat + point.lat) / 3);
  const scaleX = 111.32 * Math.cos(meanLat);
  const scaleY = 110.57;
  const ax = start.lon * scaleX;
  const ay = start.lat * scaleY;
  const bx = end.lon * scaleX;
  const by = end.lat * scaleY;
  const px = point.lon * scaleX;
  const py = point.lat * scaleY;
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

const projectOnPath = (point: Point, path: Point[]) => {
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestAlong = 0;
  let traversed = 0;

  path.slice(1).forEach((end, index) => {
    const start = path[index];
    const meanLat = toRad((start.lat + end.lat + point.lat) / 3);
    const scaleX = 111.32 * Math.cos(meanLat);
    const scaleY = 110.57;
    const ax = start.lon * scaleX;
    const ay = start.lat * scaleY;
    const bx = end.lon * scaleX;
    const by = end.lat * scaleY;
    const px = point.lon * scaleX;
    const py = point.lat * scaleY;
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    const projected = {
      lat: start.lat + (end.lat - start.lat) * t,
      lon: start.lon + (end.lon - start.lon) * t,
    };
    const distance = distanceKm(point, projected);
    const segmentLength = distanceKm(start, end);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestAlong = traversed + segmentLength * t;
    }
    traversed += segmentLength;
  });

  return { distanceKm: bestDistance, alongKm: bestAlong };
};

const distanceToPathKm = (point: Point, path: Point[]) =>
  projectOnPath(point, path).distanceKm;

const routeOverlapPercent = (requestPath: Point[], offerPath: Point[]) => {
  const [start, end] = [requestPath[0], requestPath[requestPath.length - 1]];
  let covered = 0;
  const samples = 21;
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    const sample = {
      lat: start.lat + (end.lat - start.lat) * t,
      lon: start.lon + (end.lon - start.lon) * t,
    };
    if (distanceToPathKm(sample, offerPath) <= 1.5) covered += 1;
  }
  return Math.round((covered / samples) * 100);
};

const parseDeparture = (value: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

export function findDemoRideMatches(
  requestedPickup: string,
  requestedDrop: string,
  requestedDeparture = '09:00',
): DemoRideMatch[] {
  const pickupName = canonical(requestedPickup);
  const dropName = canonical(requestedDrop);
  const pickup = POINTS[pickupName];
  const drop = POINTS[dropName];
  const requestedMinutes = parseDeparture(requestedDeparture);

  if (!pickup || !drop || pickupName === dropName || requestedMinutes === null) return [];

  const requestPath = [pickup, drop];
  const matches = DEMO_OFFERS
    .filter(({ ride }) => ride.status === 'upcoming' && ride.availableSeats > 0)
    .map(({ ride, path }) => {
      const pickupDistanceKm = distanceToPathKm(pickup, path);
      const dropDistanceKm = distanceToPathKm(drop, path);
      const routeOverlap = routeOverlapPercent(requestPath, path);
      const offerMinutes = parseDeparture(ride.departureTime.slice(11, 16)) ?? 0;
      const departureDifferenceMinutes = Math.abs(offerMinutes - requestedMinutes);
      const pickupProjection = projectOnPath(pickup, path);
      const dropProjection = projectOnPath(drop, path);
      const passengerDirectKm = Math.max(distanceKm(pickup, drop), 0.1);
      const followsOfferDirection = dropProjection.alongKm >= pickupProjection.alongKm;
      const alongRouteKm = followsOfferDirection
        ? dropProjection.alongKm - pickupProjection.alongKm
        : Number.POSITIVE_INFINITY;
      const totalPassengerPathKm = pickupDistanceKm + alongRouteKm + dropDistanceKm;
      const detourRatio = totalPassengerPathKm / passengerDirectKm - 1;
      const estimatedDetourPercent = Number.isFinite(detourRatio)
        ? Math.max(0, Math.round(detourRatio * 100))
        : 999;

      const proximityScore = Math.max(0, 1 - (pickupDistanceKm + dropDistanceKm) / 6) * 25;
      const overlapScore = routeOverlap * 0.45;
      const detourScore = Math.max(0, 1 - detourRatio / 0.75) * 20;
      const timeScore = Math.max(0, 1 - departureDifferenceMinutes / 180) * 10;
      const score = Math.round(proximityScore + overlapScore + detourScore + timeScore);

      return {
        ride, score,
        reason: `Sample corridor overlap ${routeOverlap}%; closest-point distances and schedule window included`,
        metrics: {
          pickupDistanceKm: Number(pickupDistanceKm.toFixed(2)),
          dropDistanceKm: Number(dropDistanceKm.toFixed(2)),
          routeOverlapPercent: routeOverlap,
          estimatedDetourPercent,
          departureDifferenceMinutes,
        },
      };
    })
    .filter(match =>
      match.metrics.pickupDistanceKm <= 3
      && match.metrics.dropDistanceKm <= 3
      && match.metrics.routeOverlapPercent >= 20
      && match.metrics.estimatedDetourPercent <= 75
      && match.metrics.departureDifferenceMinutes <= 180,
    )
    .sort((a, b) => b.score - a.score);

  return matches;
}

export function getDemoRideById(id: string): Ride | undefined {
  return DEMO_OFFERS.find(({ ride }) => ride.id === id)?.ride;
}
