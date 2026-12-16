import { Router } from 'express';

const router = Router();

const WCC_ADDRESS =
  "Women's Christian College, 369X+VCM, 51, College Road, opposite Standard Chartered Bank, Subba Road Avenue, Nungambakkam, Chennai, Tamil Nadu 600006, India";

type RoutePoint = { lat: number; lng: number };
type ProviderRoute = {
  distanceMeters?: number;
  duration?: string;
  staticDuration?: string;
  polyline?: { encodedPolyline?: string };
};

const normalize = (value: string) =>
  value.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const isWcc = (value: string) => {
  const normalized = normalize(value);
  return normalized.includes('womens christian college') ||
    normalized.includes('369x vcm') ||
    normalized === 'wcc' ||
    normalized === 'wcc campus';
};

const resolveAddress = (value: string) => isWcc(value)
  ? WCC_ADDRESS
  : /chennai/i.test(value)
    ? value
    : `${value}, Chennai, Tamil Nadu, India`;

const decodePolyline = (encoded: string): RoutePoint[] => {
  const points: RoutePoint[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const read = () => {
    let result = 0;
    let shift = 0;
    let byte = 0;
    do {
      if (index >= encoded.length) throw new Error('Malformed route geometry.');
      byte = encoded.charCodeAt(index++) - 63;
      if (byte < 0 || byte > 63) throw new Error('Malformed route geometry.');
      result |= (byte & 0x1f) << shift;
      shift += 5;
      if (shift > 30) throw new Error('Malformed route geometry.');
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += read();
    lng += read();
    const point = { lat: lat / 1e5, lng: lng / 1e5 };
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) ||
        Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) {
      throw new Error('Route geometry contains invalid coordinates.');
    }
    points.push(point);
    if (points.length > 15000) throw new Error('Route geometry is too large.');
  }
  if (points.length < 2) throw new Error('Route geometry is incomplete.');
  return points;
};

const parseSeconds = (value?: string) => {
  if (!value) return null;
  const parsed = Number.parseFloat(value.replace(/s$/, ''));
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
};

const minuteBuckets = new Map<string, { start: number; count: number }>();
const allowRequest = (key: string, now: number) => {
  const bucket = minuteBuckets.get(key);
  if (!bucket || now - bucket.start >= 60_000) {
    minuteBuckets.set(key, { start: now, count: 1 });
    return true;
  }
  if (bucket.count >= 20) return false;
  bucket.count += 1;
  return true;
};

// Individual route planning only. This endpoint does not locate, match, or contact other people.
router.post('/route', async (req, res) => {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  if (!allowRequest(key, Date.now())) {
    res.status(429).json({ success: false, message: 'Route request limit reached. Please try again shortly.' });
    return;
  }

  const rawPickup = typeof req.body?.pickup === 'string' ? req.body.pickup.trim() : '';
  const rawDrop = typeof req.body?.drop === 'string' ? req.body.drop.trim() : '';
  if (!rawPickup || !rawDrop || rawPickup.length > 300 || rawDrop.length > 300 ||
      /[\u0000-\u001f]/.test(rawPickup + rawDrop)) {
    res.status(400).json({ success: false, message: 'Enter valid pickup and destination addresses (up to 300 characters each).' });
    return;
  }
  if (isWcc(rawPickup) === isWcc(rawDrop)) {
    res.status(400).json({ success: false, message: 'Set exactly one endpoint to Women’s Christian College, Chennai.' });
    return;
  }

  const pickup = resolveAddress(rawPickup);
  const drop = resolveAddress(rawDrop);
  const apiKey = process.env.GOOGLE_ROUTES_API_KEY;
  if (!apiKey) {
    res.status(503).json({ success: false, message: 'Google Routes API is not configured. Set GOOGLE_ROUTES_API_KEY in the backend secret environment.' });
    return;
  }

  try {
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify({
        origin: { address: pickup },
        destination: { address: drop },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
        computeAlternativeRoutes: true,
        languageCode: 'en-IN',
        regionCode: 'IN',
        units: 'METRIC',
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('Google Routes API request failed:', response.status, detail.slice(0, 400));
      res.status(502).json({ success: false, message: 'Google Maps could not resolve or route these addresses. Check the spelling and try a more specific Chennai address.' });
      return;
    }

    const payload = await response.json() as { routes?: ProviderRoute[] };
    const routes = (payload.routes ?? []).slice(0, 3).flatMap((item, index) => {
      const encoded = item.polyline?.encodedPolyline;
      if (!encoded || !Number.isFinite(item.distanceMeters) || (item.distanceMeters ?? 0) <= 0) return [];
      return [{
        id: String(index + 1),
        label: index === 0 ? 'Recommended' : `Alternative ${index}`,
        distanceMeters: item.distanceMeters as number,
        trafficDurationSeconds: parseSeconds(item.duration),
        normalDurationSeconds: parseSeconds(item.staticDuration),
        points: decodePolyline(encoded),
      }];
    });

    if (!routes.length) {
      res.status(404).json({ success: false, message: 'No drivable road route was found for these addresses.' });
      return;
    }

    res.status(200).json({
      success: true,
      provider: 'Google Routes API',
      pickup,
      drop,
      routes,
      routeMode: 'individual-navigation',
    });
  } catch (error) {
    console.error('Route calculation failed:', error);
    res.status(502).json({ success: false, message: 'Route calculation failed. Please retry.' });
  }
});

export default router;
