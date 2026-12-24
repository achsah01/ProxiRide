
import { Router } from 'express';
import {
  calculateGoogleRoutes,
  RouteServiceError,
} from '../services/googleRoutesService';

const router = Router();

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
  const now = Date.now();

  if (minuteBuckets.size > 2000) {
    for (const [address, bucket] of minuteBuckets) {
      if (now - bucket.start >= 60_000) {
        minuteBuckets.delete(address);
      }
    }
  }

  if (!allowRequest(key, now)) {
    res.status(429).json({
      success: false,
      message: 'Route request limit reached. Please try again shortly.',
    });
    return;
  }

  const rawPickup =
    typeof req.body?.pickup === 'string' ? req.body.pickup.trim() : '';

  const rawDrop =
    typeof req.body?.drop === 'string' ? req.body.drop.trim() : '';

  if (
    !rawPickup ||
    !rawDrop ||
    rawPickup.length > 300 ||
    rawDrop.length > 300 ||
    // eslint-disable-next-line no-control-regex -- Reject control characters in user-supplied addresses.
    /[\u0000-\u001f]/.test(rawPickup + rawDrop)
  ) {
    res.status(400).json({
      success: false,
      message:
        'Enter valid pickup and destination addresses (up to 300 characters each).',
    });
    return;
  }

  try {
    const result = await calculateGoogleRoutes(rawPickup, rawDrop);

    const routes = result.routes.map(
      ({
        encodedPolyline: _encodedPolyline,
        ...route
      }) => route,
    );

    res.status(200).json({
      success: true,
      provider: 'Google Routes API',
      pickup: result.pickup,
      drop: result.drop,
      routes,
      routeMode: 'individual-navigation',
    });
  } catch (error) {
    if (error instanceof RouteServiceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error('Route calculation failed:', error);

    res.status(502).json({
      success: false,
      message: 'Route calculation failed. Please retry.',
    });
  }
});

export default router;
