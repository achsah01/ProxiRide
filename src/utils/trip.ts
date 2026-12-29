import { Alert, Linking } from 'react-native';

export const formatWhen = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
      });
};

export const km = (meters: number) => `${(meters / 1000).toFixed(1)} km`;

// "3.0 of 6.0 km (50%) of the ₹100 full-route fare"
export const fareSplit = (
  farePerSeat: number,
  travelledMeters?: number | null,
  rideMeters?: number | null,
) => {
  if (!travelledMeters || !rideMeters) return `Full-route fare ₹${farePerSeat}`;
  const percent = Math.min(100, Math.round((travelledMeters / rideMeters) * 100));
  return `${km(travelledMeters)} of ${km(rideMeters)} (${percent}%) of the ₹${farePerSeat} full-route fare`;
};

export const shortAddress = (value: string) =>
  /women.?s christian college/i.test(value)
    ? 'WCC Campus'
    : value.split(',').slice(0, 2).join(',');

const open = (url: string) =>
  Linking.openURL(url).catch(() =>
    Alert.alert('Could not open', 'No app on this phone can open that.'),
  );

// Google Maps turn-by-turn from the phone's current location.
export const navigateTo = (
  place: string,
  lat?: number | null,
  lng?: number | null,
) => {
  const destination =
    typeof lat === 'number' && typeof lng === 'number'
      ? `${lat},${lng}`
      : place;
  return open(
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      destination,
    )}&travelmode=driving&dir_action=navigate`,
  );
};

export const callPhone = (phone: string) => open(`tel:${phone}`);

export const showError = (title: string) => (err: unknown) =>
  Alert.alert(title, err instanceof Error ? err.message : 'Please try again.');
