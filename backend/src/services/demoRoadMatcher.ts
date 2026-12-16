export type RoadPoint = { lat: number; lng: number };
type Landmark = { label: string; lat: number; lng: number };
type RouteResult = {
  distanceMeters: number;
  durationSeconds: number | null;
  staticDurationSeconds: number | null;
  points: RoadPoint[];
};
type DemoRide = {
  id: string; driverName: string; pickup: string; drop: string; departureTime: string;
  farePerSeat: number; totalSeats: number; availableSeats: number; status: string; isDemo: true;
};
type SampleOffer = {
  ride: DemoRide;
  origin: Landmark;
  destination: Landmark;
};
export type RoadMatch = {
  ride: DemoRide;
  score: number;
  reason: string;
  metrics: {
    routeOverlapPercent: number;
    pickupDistanceKm: number;
    dropDistanceKm: number;
    baselineDistanceKm: number;
    detourDistanceKm: number;
    estimatedDetourPercent: number;
    baselineDurationMinutes: number | null;
    detourDurationMinutes: number | null;
    departureDifferenceMinutes: number;
  };
};

const LANDMARKS: Record<string, Landmark> = {
  'wcc campus': { label: 'WCC Campus', lat: 13.0691, lng: 80.2487 },
  'government museum egmore': { label: 'Government Museum, Egmore', lat: 13.0694, lng: 80.2570 },
  'marina beach': { label: 'Marina Beach', lat: 13.0500, lng: 80.2824 },
  'guindy national park': { label: 'Guindy National Park', lat: 13.0067, lng: 80.2206 },
  't nagar': { label: 'T. Nagar', lat: 13.0418, lng: 80.2341 },
  'egmore station': { label: 'Egmore Station', lat: 13.0732, lng: 80.2609 },
  'nungambakkam': { label: 'Nungambakkam', lat: 13.0569, lng: 80.2425 },
  'lighthouse': { label: 'Chennai Lighthouse', lat: 13.0358, lng: 80.2785 },
  'saidapet': { label: 'Saidapet', lat: 13.0213, lng: 80.2231 },
  'nandanam': { label: 'Nandanam', lat: 13.0338, lng: 80.2400 },
};
const normalize = (value: string) => value.normalize('NFKD').toLowerCase()
  .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
const ALIASES: Record<string, string> = {
  wcc: 'wcc campus',
  'womens christian college': 'wcc campus',
  'womens christian college campus': 'wcc campus',
  'government museum': 'government museum egmore',
  'egmore museum': 'government museum egmore',
  tnagar: 't nagar',
};
export const resolveDemoLandmark = (value: unknown): Landmark | undefined => {
  if (typeof value !== 'string') return undefined;
  const key = normalize(value);
  return LANDMARKS[ALIASES[key] ?? key];
};
const point = (name: string) => LANDMARKS[name];

const OFFERS: SampleOffer[] = [
  { ride: { id: 'sample-wcc-egmore', driverName: 'Sample Driver A', pickup: 'WCC Campus', drop: 'Government Museum, Egmore', departureTime: '2027-01-12T09:00:00+05:30', farePerSeat: 0, totalSeats: 2, availableSeats: 2, status: 'upcoming', isDemo: true }, origin: point('wcc campus'), destination: point('government museum egmore') },
  { ride: { id: 'sample-wcc-marina', driverName: 'Sample Driver B', pickup: 'WCC Campus', drop: 'Marina Beach', departureTime: '2027-01-12T10:30:00+05:30', farePerSeat: 0, totalSeats: 3, availableSeats: 3, status: 'upcoming', isDemo: true }, origin: point('wcc campus'), destination: point('marina beach') },
  { ride: { id: 'sample-t-nagar-wcc', driverName: 'Sample Driver C', pickup: 'T. Nagar', drop: 'WCC Campus', departureTime: '2027-01-12T11:15:00+05:30', farePerSeat: 0, totalSeats: 2, availableSeats: 2, status: 'upcoming', isDemo: true }, origin: point('t nagar'), destination: point('wcc campus') },
  { ride: { id: 'sample-wcc-guindy', driverName: 'Sample Driver D', pickup: 'WCC Campus', drop: 'Guindy National Park', departureTime: '2027-01-12T12:00:00+05:30', farePerSeat: 0, totalSeats: 1, availableSeats: 1, status: 'upcoming', isDemo: true }, origin: point('wcc campus'), destination: point('guindy national park') },
];

const decodePolyline = (encoded: string): RoadPoint[] => {
  const result: RoadPoint[] = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    const read = () => {
      let value = 0, shift = 0, byte = 0;
      do {
        if (index >= encoded.length) throw new Error('Malformed route geometry.');
        byte = encoded.charCodeAt(index++) - 63;
        if (byte < 0 || byte > 63) throw new Error('Malformed route geometry.');
        value |= (byte & 31) << shift;
        shift += 5;
        if (shift > 30) throw new Error('Malformed route geometry.');
      } while (byte >= 32);
      return value & 1 ? ~(value >> 1) : value >> 1;
    };
    lat += read(); lng += read();
    result.push({ lat: lat / 1e5, lng: lng / 1e5 });
    if (result.length > 15000) throw new Error('Route geometry is too large.');
  }
  if (result.length < 2) throw new Error('Route geometry is incomplete.');
  return result;
};

const cache = new Map<string, { expiresAt: number; value: RouteResult }>();
const CACHE_TTL_MS = 15 * 60 * 1000;
const CACHE_LIMIT = 300;
const seconds = (value?: string) => {
  if (!value) return null;
  const parsed = Number.parseFloat(value.replace(/s$/, ''));
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
};
const getRoadRoute = async (
  origin: Landmark, destination: Landmark, apiKey: string,
  intermediates: Landmark[] = [],
): Promise<RouteResult> => {
  const cacheKey = [origin.label, ...intermediates.map(item => item.label), destination.label].join('|');
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  if (cached) cache.delete(cacheKey);

  const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline',
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
      destination: { location: { latLng: { latitude: destination.lat, longitude: destination.lng } } },
      intermediates: intermediates.map(item => ({
        location: { latLng: { latitude: item.lat, longitude: item.lng } },
      })),
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
      languageCode: 'en-IN',
      units: 'METRIC',
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Routes API error', response.status, detail.slice(0, 300));
    throw new Error('Road route provider could not calculate one of the sample routes.');
  }
  const payload = await response.json() as {
    routes?: Array<{ distanceMeters?: number; duration?: string; staticDuration?: string; polyline?: { encodedPolyline?: string } }>;
  };
  const route = payload.routes?.[0];
  if (!route?.polyline?.encodedPolyline || !Number.isFinite(route.distanceMeters)) {
    throw new Error('Road route provider returned incomplete route data.');
  }
  const value: RouteResult = {
    distanceMeters: route.distanceMeters as number,
    durationSeconds: seconds(route.duration),
    staticDurationSeconds: seconds(route.staticDuration),
    points: decodePolyline(route.polyline.encodedPolyline),
  };
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
};

const rad = (n: number) => n * Math.PI / 180;
const haversineKm = (a: RoadPoint, b: RoadPoint) => {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};
export const projectRoadPoint = (p: RoadPoint, path: RoadPoint[]) => {
  let best = Number.POSITIVE_INFINITY, along = 0, traversed = 0;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1], b = path[i];
    const scaleX = 111.32 * Math.cos(rad((a.lat + b.lat + p.lat) / 3));
    const scaleY = 110.57;
    const ax = a.lng * scaleX, ay = a.lat * scaleY;
    const dx = (b.lng - a.lng) * scaleX, dy = (b.lat - a.lat) * scaleY;
    const px = (p.lng - a.lng) * scaleX, py = (p.lat - a.lat) * scaleY;
    const length2 = dx * dx + dy * dy;
    const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / length2));
    const nearest = { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
    const distance = haversineKm(p, nearest);
    const segmentKm = haversineKm(a, b);
    if (distance < best) { best = distance; along = traversed + segmentKm * t; }
    traversed += segmentKm;
  }
  return { distanceKm: best, alongKm: along };
};
export const roadPathLengthKm = (path: RoadPoint[]) =>
  path.slice(1).reduce((sum, p, i) => sum + haversineKm(path[i], p), 0);
export const calculateRoadOverlapPercent = (request: RoadPoint[], offer: RoadPoint[]) => {
  const requestLength = roadPathLengthKm(request);
  const sampleCount = Math.max(12, Math.min(120, Math.ceil(requestLength / 0.25)));
  let coveredKm = 0, previousAlong = -1;
  for (let i = 0; i < sampleCount; i += 1) {
    const target = requestLength * (i + 0.5) / sampleCount;
    let traversed = 0, sample = request[0];
    for (let j = 1; j < request.length; j += 1) {
      const segment = haversineKm(request[j - 1], request[j]);
      if (traversed + segment >= target) {
        const t = segment === 0 ? 0 : (target - traversed) / segment;
        sample = { lat: request[j - 1].lat + (request[j].lat - request[j - 1].lat) * t, lng: request[j - 1].lng + (request[j].lng - request[j - 1].lng) * t };
        break;
      }
      traversed += segment;
    }
    const projected = projectRoadPoint(sample, offer);
    if (projected.distanceKm <= 0.30 && projected.alongKm + 0.08 >= previousAlong) {
      coveredKm += requestLength / sampleCount;
      previousAlong = Math.max(previousAlong, projected.alongKm);
    }
  }
  return requestLength > 0 ? Math.round(coveredKm / requestLength * 100) : 0;
};
const parseTime = (value: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]), m = Number(match[2]);
  return h <= 23 && m <= 59 ? h * 60 + m : null;
};

export async function findRoadBasedDemoMatches(
  pickup: Landmark, drop: Landmark, departureTime: string, apiKey: string,
): Promise<RoadMatch[]> {
  if (pickup.label !== 'WCC Campus' && drop.label !== 'WCC Campus') {
    throw new Error('A demo journey must include WCC Campus as pickup or drop-off.');
  }
  const requestedMinutes = parseTime(departureTime);
  if (requestedMinutes === null || pickup.label === drop.label) return [];
  const requestRoute = await getRoadRoute(pickup, drop, apiKey);
  const results: RoadMatch[] = [];

  // Deliberately serial: at most eight candidate-route calls plus one request route.
  for (const offer of OFFERS) {
    if (offer.ride.availableSeats <= 0) continue;
    const baseline = await getRoadRoute(offer.origin, offer.destination, apiKey);
    const pickupProjection = projectRoadPoint(pickup, baseline.points);
    const dropProjection = projectRoadPoint(drop, baseline.points);
    const followsDirection = dropProjection.alongKm > pickupProjection.alongKm;
    const overlap = followsDirection ? calculateRoadOverlapPercent(requestRoute.points, baseline.points) : 0;
    const detourWaypoints = [pickup, drop].filter(item =>
      item.label !== offer.origin.label && item.label !== offer.destination.label,
    );
    const detour = followsDirection
      ? await getRoadRoute(offer.origin, offer.destination, apiKey, detourWaypoints)
      : null;
    const detourMeters = detour?.distanceMeters ?? baseline.distanceMeters;
    const extraMeters = Math.max(0, detourMeters - baseline.distanceMeters);
    const detourPercent = baseline.distanceMeters > 0 ? extraMeters / baseline.distanceMeters * 100 : 999;
    const pickupKm = pickupProjection.distanceKm;
    const dropKm = dropProjection.distanceKm;
    const offerTime = parseTime(offer.ride.departureTime.slice(11, 16)) ?? 0;
    const timeDifference = Math.abs(offerTime - requestedMinutes);
    const overlapScore = overlap * 0.40;
    const accessScore = Math.max(0, 1 - (pickupKm + dropKm) / 4) * 15;
    const detourScore = Math.max(0, 1 - detourPercent / 35) * 30;
    const timeScore = Math.max(0, 1 - timeDifference / 120) * 15;
    const score = Math.round(overlapScore + accessScore + detourScore + timeScore);

    if (followsDirection && overlap >= 30 && pickupKm <= 2 && dropKm <= 2 && detourPercent <= 35 && timeDifference <= 120) {
      results.push({
        ride: offer.ride,
        score,
        reason: 'Ranked using Google road geometry, ordered route overlap, waypoint detour, and sample departure-time compatibility.',
        metrics: {
          routeOverlapPercent: overlap,
          pickupDistanceKm: Number(pickupKm.toFixed(2)),
          dropDistanceKm: Number(dropKm.toFixed(2)),
          baselineDistanceKm: Number((baseline.distanceMeters / 1000).toFixed(2)),
          detourDistanceKm: Number((detourMeters / 1000).toFixed(2)),
          estimatedDetourPercent: Math.round(detourPercent),
          baselineDurationMinutes: baseline.durationSeconds === null ? null : Math.round(baseline.durationSeconds / 60),
          detourDurationMinutes: detour?.durationSeconds === null || !detour ? null : Math.round(detour.durationSeconds / 60),
          departureDifferenceMinutes: timeDifference,
        },
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}
