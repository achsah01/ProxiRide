import { Router } from 'express';

const router = Router();

type Landmark = { label: string; lat: number; lng: number };

const LANDMARKS: Record<string, Landmark> = {
  'wcc campus': { label: 'WCC Campus', lat: 13.0691, lng: 80.2487 },
  'womens christian college': { label: 'WCC Campus', lat: 13.0691, lng: 80.2487 },
  'government museum egmore': { label: 'Government Museum, Egmore', lat: 13.0694, lng: 80.2570 },
  'government museum': { label: 'Government Museum, Egmore', lat: 13.0694, lng: 80.2570 },
  'egmore museum': { label: 'Government Museum, Egmore', lat: 13.0694, lng: 80.2570 },
  'marina beach': { label: 'Marina Beach', lat: 13.0500, lng: 80.2824 },
  'guindy national park': { label: 'Guindy National Park', lat: 13.0067, lng: 80.2206 },
  't nagar': { label: 'T. Nagar', lat: 13.0418, lng: 80.2341 },
  'tnagar': { label: 'T. Nagar', lat: 13.0418, lng: 80.2341 },
  'egmore station': { label: 'Egmore Station', lat: 13.0732, lng: 80.2609 },
  'nungambakkam': { label: 'Nungambakkam', lat: 13.0569, lng: 80.2425 },
  'lighthouse': { label: 'Chennai Lighthouse', lat: 13.0358, lng: 80.2785 },
  'saidapet': { label: 'Saidapet', lat: 13.0213, lng: 80.2231 },
  'nandanam': { label: 'Nandanam', lat: 13.0338, lng: 80.2400 },
};

const normalize = (value: unknown) =>
  typeof value === 'string'
    ? value.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    : '';

const decodePolyline = (encoded: string) => {
  const points: Array<{ lat: number; lng: number }> = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index <= encoded.length);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index <= encoded.length);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
    if (points.length > 12000) throw new Error('Route geometry exceeded the supported size.');
  }

  return points;
};

const parseSeconds = (value?: string) => {
  if (!value) return null;
  const seconds = Number.parseFloat(value.replace(/s$/, ''));
  return Number.isFinite(seconds) ? Math.round(seconds) : null;
};

// Road-routing preview for a small allowlist of public Chennai landmarks only.
// It is not connected to user location, driver offers, booking, or dispatch.
router.post('/route', async (req, res) => {
  const pickup = LANDMARKS[normalize(req.body?.pickup)];
  const drop = LANDMARKS[normalize(req.body?.drop)];

  if (!pickup || !drop || pickup.label === drop.label) {
    res.status(400).json({
      success: false,
      message: 'Choose two different supported Chennai demo landmarks.',
    });
    return;
  }

  if (pickup.label !== 'WCC Campus' && drop.label !== 'WCC Campus') {
    res.status(400).json({
      success: false,
      message: 'A route preview must start or end at WCC Campus.',
    });
    return;
  }

  const apiKey = process.env.GOOGLE_ROUTES_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      success: false,
      message: 'Road routing is not configured yet. A WCC administrator must configure the Google Routes API key on the backend.',
    });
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
        origin: { location: { latLng: { latitude: pickup.lat, longitude: pickup.lng } } },
        destination: { location: { latLng: { latitude: drop.lat, longitude: drop.lng } } },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
        computeAlternativeRoutes: true,
        languageCode: 'en-IN',
        units: 'METRIC',
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error('Google Routes API request failed:', response.status, details.slice(0, 500));
      res.status(502).json({
        success: false,
        message: 'The road-routing provider could not calculate this preview. Please try again later.',
      });
      return;
    }

    const payload = await response.json() as {
      routes?: Array<{
        distanceMeters?: number;
        duration?: string;
        staticDuration?: string;
        polyline?: { encodedPolyline?: string };
      }>;
    };

    const routes = (payload.routes ?? []).slice(0, 3).flatMap((route, index) => {
      const encoded = route.polyline?.encodedPolyline;
      if (!encoded || !Number.isFinite(route.distanceMeters)) return [];
      return [{
        id: String(index + 1),
        label: index === 0 ? 'Recommended' : `Alternative ${index}`,
        distanceMeters: route.distanceMeters,
        trafficDurationSeconds: parseSeconds(route.duration),
        normalDurationSeconds: parseSeconds(route.staticDuration),
        points: decodePolyline(encoded),
      }];
    });

    if (routes.length === 0) {
      res.status(502).json({ success: false, message: 'No road route was returned for these landmarks.' });
      return;
    }

    res.status(200).json({
      success: true,
      provider: 'Google Routes API',
      pickup: pickup.label,
      drop: drop.label,
      routes,
      demoOnly: true,
    });
  } catch (error) {
    console.error('Road-routing preview failed:', error);
    res.status(502).json({
      success: false,
      message: 'Could not load the Chennai road route. Check the backend connection and try again.',
    });
  }
});

export default router;
