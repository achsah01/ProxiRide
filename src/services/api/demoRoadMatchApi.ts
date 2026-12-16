import { apiRequest } from './apiClient';
import type { DemoRoadRoute } from './demoRoutingApi';

export type RoadMatchMetrics = {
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
export type RoadBasedDemoMatch = {
  ride: {
    id: string; driverName: string; pickup: string; drop: string;
    departureTime: string; farePerSeat: number; totalSeats: number;
    availableSeats: number; status: string; isDemo: true;
  };
  score: number;
  reason: string;
  metrics: RoadMatchMetrics;
};
type RoadMatchResponse = {
  success: true;
  provider: string;
  matches: RoadBasedDemoMatch[];
  demoOnly: true;
  scoringVersion: string;
};
export function fetchRoadBasedDemoMatches(pickup: string, drop: string, departureTime: string) {
  return apiRequest<RoadMatchResponse>('/api/demo-routing/matches', {
    method: 'POST',
    body: { pickup, drop, departureTime },
  });
}
