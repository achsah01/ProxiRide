import { Router } from 'express';
import { findRoadBasedDemoMatches, resolveDemoLandmark } from '../services/demoRoadMatcher';

const router = Router();
const minuteBuckets = new Map<string, { start: number; count: number }>();
const MAX_REQUESTS_PER_MINUTE = 20;

router.post('/matches', async (req, res) => {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = minuteBuckets.get(key);
  if (!bucket || now - bucket.start >= 60_000) {
    minuteBuckets.set(key, { start: now, count: 1 });
  } else if (bucket.count >= MAX_REQUESTS_PER_MINUTE) {
    res.status(429).json({ success: false, message: 'Demo route-matching request limit reached. Please wait a minute.' });
    return;
  } else {
    bucket.count += 1;
  }
  if (minuteBuckets.size > 2000) {
    for (const [address, value] of minuteBuckets) {
      if (now - value.start >= 60_000) minuteBuckets.delete(address);
    }
  }

  const pickup = resolveDemoLandmark(req.body?.pickup);
  const drop = resolveDemoLandmark(req.body?.drop);
  const departureTime = typeof req.body?.departureTime === 'string' ? req.body.departureTime : '09:00';
  if (!/^(?:[01]?\\d|2[0-3]):[0-5]\\d$/.test(departureTime)) {
    res.status(400).json({ success: false, message: 'Departure time must use 24-hour HH:mm format.' });
    return;
  }
  if (!pickup || !drop || pickup.label === drop.label) {
    res.status(400).json({ success: false, message: 'Choose two different supported Chennai demo landmarks.' });
    return;
  }
  if (pickup.label !== 'WCC Campus' && drop.label !== 'WCC Campus') {
    res.status(400).json({ success: false, message: 'A demo journey must start or end at WCC Campus.' });
    return;
  }
  const apiKey = process.env.GOOGLE_ROUTES_API_KEY;
  if (!apiKey) {
    res.status(503).json({ success: false, message: 'Road-based matching is not configured. A WCC administrator must configure the server-side Routes API key.' });
    return;
  }
  try {
    const matches = await findRoadBasedDemoMatches(pickup, drop, departureTime, apiKey);
    res.status(200).json({ success: true, provider: 'Google Routes API', matches, demoOnly: true, scoringVersion: 'road-v1' });
  } catch (error) {
    console.error('Demo road matching failed:', error);
    res.status(502).json({ success: false, message: error instanceof Error ? error.message : 'Road-based matching is temporarily unavailable.' });
  }
});

export default router;
