import { Router } from 'express';
import { resolveChennaiAddress } from '../services/routeAddress';

const router = Router();
type RoutePoint = { lat: number; lng: number };
type ProviderRoute = {
  distanceMeters?: number;
  duration?: string;
  staticDuration?: string;
  polyline?: { encodedPolyline?: string };
};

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
      // eslint-disable-next-line no-bitwise
      result |= (byte & 0x1f) << shift;
      shift += 5;
      if (shift > 30) throw new Error('Malformed route geometry.');
    } while (byte >= 0x20);
    // eslint-disable-next-line no-bitwise
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (index < encoded.length) {
    lat += read();
    lng += read();
    const point = { lat: lat / 1e5, lng: lng / 1e5 };
    if (Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) {
      throw new Error('Invalid route coordinates.');
    }
    points.push(point);
    if (points.length > 15000) throw new Error('Route geometry too large.');
  }
  if (points.length < 2) throw new Error('Incomplete route geometry.');
  return points;
};

const seconds = (value?: string) => {
  if (!value) return null;
  const parsed = Number.parseFloat(value.replace(/s$/, ''));
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
};

const buckets = new Map<string, { started: number; count: number }>();
router.post('/route', async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now - bucket.started > 60_000) buckets.delete(key);
  }
  const bucket = buckets.get(ip);
  if (bucket && bucket.count >= 20 && now - bucket.started < 60_000) {
    res.status(429).json({ success: false, message: 'Too many route requests. Try again in a minute.' });
    return;
  }
  if (!bucket || now - bucket.started >= 60_000) buckets.set(ip, { started: now, count: 1 });
  else bucket.count += 1;

  const rawPickup = typeof req.body?.pickup === 'string' ? req.body.pickup.trim() : '';
  const rawDrop = typeof req.body?.drop === 'string' ? req.body.drop.trim() : '';
  if (!rawPickup || !rawDrop || rawPickup.length > 300 || rawDrop.length > 300 ||
      /[\u0000-\u001f]/.test(rawPickup + rawDrop) ||
      rawPickup.toLowerCase() === rawDrop.toLowerCase()) {
    res.status(400).json({ success: false, message: 'Enter two different valid pickup and drop addresses (maximum 300 characters each).' });
    return;
  }

  const apiKey = process.env.GOOGLE_ROUTES_API_KEY;
  if (!apiKey) {
    res.status(503).json({ success: false, message: 'Google Routes API is not configured on the backend.' });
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
        origin: { address: resolveChennaiAddress(rawPickup) },
        destination: { address: resolveChennaiAddress(rawDrop) },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
        computeAlternativeRoutes: true,
        languageCode: 'en-IN',
        regionCode: 'IN',
        units: 'METRIC',
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('Google Routes API error:', response.status, detail.slice(0, 400));
      res.status(502).json({ success: false, message: 'Google Maps could not calculate this route. Check both addresses and try again.' });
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
        durationSeconds: seconds(item.duration),
        normalDurationSeconds: seconds(item.staticDuration),
        points: decodePolyline(encoded),
      }];
    });

    if (!routes.length) {
      res.status(404).json({ success: false, message: 'No drivable route was found for these addresses.' });
      return;
    }
    res.status(200).json({ success: true, provider: 'Google Routes API', routes });
  } catch (error) {
    console.error('Google route calculation failed:', error);
    res.status(502).json({ success: false, message: 'Route calculation failed. Please try again.' });
  }
});
export default router;
