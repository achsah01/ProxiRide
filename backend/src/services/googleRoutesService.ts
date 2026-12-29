
import {
  hasExactlyOneWccEndpoint,
  resolveChennaiAddress,
} from './routeAddress';

export type RoutePoint = {
  lat: number;
  lng: number;
};

type ProviderRoute = {
  distanceMeters?: number;
  duration?: string;
  staticDuration?: string;
  polyline?: {
    encodedPolyline?: string;
  };
};

export type CalculatedRoute = {
  id: string;
  label: string;
  distanceMeters: number;
  estimatedDurationSeconds: number | null;
  normalDurationSeconds: number | null;
  encodedPolyline: string;
  points: RoutePoint[];
};

export class RouteServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'RouteServiceError';
  }
}

export const decodePolyline = (encoded: string): RoutePoint[] => {
  const points: RoutePoint[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const read = () => {
    let result = 0;
    let shift = 0;
    let byte = 0;

    do {
      if (index >= encoded.length) {
        throw new Error('Malformed route geometry.');
      }

      byte = encoded.charCodeAt(index++) - 63;

      if (byte < 0 || byte > 63) {
        throw new Error('Malformed route geometry.');
      }

      // Encoded-polyline decoding requires 5-bit bitwise operations.
      // eslint-disable-next-line no-bitwise -- Required by the Google encoded-polyline format.
      result |= (byte & 0x1f) << shift;

      shift += 5;

      if (shift > 30) {
        throw new Error('Malformed route geometry.');
      }
    } while (byte >= 0x20);

    // eslint-disable-next-line no-bitwise -- Required to restore signed zig-zag encoded deltas.
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += read();
    lng += read();

    const point = {
      lat: lat / 1e5,
      lng: lng / 1e5,
    };

    if (
      !Number.isFinite(point.lat) ||
      !Number.isFinite(point.lng) ||
      Math.abs(point.lat) > 90 ||
      Math.abs(point.lng) > 180
    ) {
      throw new Error('Route geometry contains invalid coordinates.');
    }

    points.push(point);

    if (points.length > 15000) {
      throw new Error('Route geometry is too large.');
    }
  }

  if (points.length < 2) {
    throw new Error('Route geometry is incomplete.');
  }

  return points;
};

const parseSeconds = (value?: string): number | null => {
  if (!value) return null;

  const parsed = Number.parseFloat(value.replace(/s$/, ''));

  return Number.isFinite(parsed) && parsed >= 0
    ? Math.round(parsed)
    : null;
};

type RouteLookup = {
  pickup: string;
  drop: string;
  routes: CalculatedRoute[];
};

// The demo key allows 100 requests a day, and one booking asks for the same
// route several times (map, search, drop-off options, request).
const ROUTE_CACHE_MS = 10 * 60_000;
const routeCache = new Map<string, { at: number; value: RouteLookup }>();

export const calculateGoogleRoutes = async (
  rawPickup: string,
  rawDrop: string,
): Promise<{
  pickup: string;
  drop: string;
  routes: CalculatedRoute[];
}> => {
  if (!hasExactlyOneWccEndpoint(rawPickup, rawDrop)) {
    throw new RouteServiceError(
      400,
      'Set exactly one endpoint to Women’s Christian College, Chennai.',
    );
  }

  const pickup = resolveChennaiAddress(rawPickup);
  const drop = resolveChennaiAddress(rawDrop);

  const cacheKey = `${pickup}|${drop}`.toLowerCase();
  const cached = routeCache.get(cacheKey);

  if (cached && Date.now() - cached.at < ROUTE_CACHE_MS) {
    return cached.value;
  }

  const apiKey = process.env.GOOGLE_ROUTES_API_KEY;

  if (!apiKey) {
    throw new RouteServiceError(
      503,
      'Google Routes API is not configured. Set GOOGLE_ROUTES_API_KEY in the backend secret environment.',
    );
  }

  try {
    const response = await fetch(
      'https://routes.googleapis.com/directions/v2:computeRoutes',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline',
        },
        body: JSON.stringify({
          origin: { address: pickup },
          destination: { address: drop },
          travelMode: 'DRIVE',
          routingPreference: 'TRAFFIC_UNAWARE',
          computeAlternativeRoutes: true,
          languageCode: 'en-IN',
          regionCode: 'IN',
          units: 'METRIC',
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    if (!response.ok) {
      const detail = await response.text();

      console.error(
        'Google Routes API request failed:',
        response.status,
        detail.slice(0, 400),
      );

      throw new RouteServiceError(
        502,
        'Google Maps could not resolve or route these addresses. Check the spelling and try a more specific Chennai address.',
      );
    }

    const payload = await response.json() as {
      routes?: ProviderRoute[];
    };

    const routes = (payload.routes ?? [])
      .slice(0, 3)
      .flatMap((item, index): CalculatedRoute[] => {
        const encoded = item.polyline?.encodedPolyline;

        if (
          !encoded ||
          !Number.isFinite(item.distanceMeters) ||
          (item.distanceMeters ?? 0) <= 0
        ) {
          return [];
        }

        return [{
          id: String(index + 1),
          label: index === 0 ? 'Recommended' : `Alternative ${index}`,
          distanceMeters: item.distanceMeters as number,
          estimatedDurationSeconds: parseSeconds(item.duration),
          normalDurationSeconds: parseSeconds(item.staticDuration),
          encodedPolyline: encoded,
          points: decodePolyline(encoded),
        }];
      });

    if (!routes.length) {
      throw new RouteServiceError(
        404,
        'No drivable road route was found for these addresses.',
      );
    }

    if (routeCache.size >= 200) {
      routeCache.clear();
    }

    routeCache.set(cacheKey, {
      at: Date.now(),
      value: { pickup, drop, routes },
    });

    return {
      pickup,
      drop,
      routes,
    };
  } catch (error) {
    if (error instanceof RouteServiceError) {
      throw error;
    }

    console.error('Google route calculation failed:', error);

    throw new RouteServiceError(
      502,
      'Route calculation failed. Please retry.',
    );
  }
};
