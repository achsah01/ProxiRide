import { apiRequest } from './apiClient';

export type RoutePoint = { lat: number; lng: number };
export type GoogleRoadRoute = {
  id: string;
  label: string;
  distanceMeters: number;
  durationSeconds: number | null;
  normalDurationSeconds: number | null;
  points: RoutePoint[];
};
type GoogleRoutesResponse = { success: true; provider: string; routes: GoogleRoadRoute[] };

export const getGoogleRoadRoutes = (pickup: string, drop: string) =>
  apiRequest<GoogleRoutesResponse>('/api/maps/route', {
    method: 'POST',
    body: { pickup, drop },
  });

export const formatRouteDistance = (meters: number) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;

export const formatRouteDuration = (seconds: number | null) => {
  if (seconds === null) return 'Unavailable';
  const minutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours} hr ${remainder} min` : `${minutes} min`;
};
