import { apiRequest } from './apiClient';

export type RoadRoutePoint = { lat: number; lng: number };

export type DemoRoadRoute = {
  id: string;
  label: string;
  distanceMeters: number;
  trafficDurationSeconds: number | null;
  normalDurationSeconds: number | null;
  points: RoadRoutePoint[];
};

type DemoRoadRouteResponse = {
  success: true;
  provider: string;
  pickup: string;
  drop: string;
  routes: DemoRoadRoute[];
  demoOnly: true;
};

export function fetchDemoRoadRoutes(pickup: string, drop: string) {
  return apiRequest<DemoRoadRouteResponse>('/api/demo-routing/route', {
    method: 'POST',
    body: { pickup, drop },
  });
}

export const formatDistance = (meters: number) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;

export const formatDuration = (seconds: number | null) => {
  if (seconds === null) return 'Unavailable';
  const minutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours > 0 ? `${hours} hr ${remainder} min` : `${minutes} min`;
};
