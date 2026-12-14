import type { Ride } from '../../../types/ride';

const DEMO_RIDES: Ride[] = [
  {
    id: 'sample-wcc-egmore',
    driverName: 'Sample Driver A',
    pickup: 'WCC Campus',
    drop: 'Government Museum, Egmore',
    departureTime: '2027-01-12T09:00:00+05:30',
    farePerSeat: 0,
    totalSeats: 2,
    availableSeats: 2,
    status: 'upcoming',
    isDemo: true,
  },
  {
    id: 'sample-wcc-marina',
    driverName: 'Sample Driver B',
    pickup: 'WCC Campus',
    drop: 'Marina Beach',
    departureTime: '2027-01-12T10:30:00+05:30',
    farePerSeat: 0,
    totalSeats: 3,
    availableSeats: 3,
    status: 'upcoming',
    isDemo: true,
  },
  {
    id: 'sample-t-nagar-wcc',
    driverName: 'Sample Driver C',
    pickup: 'T. Nagar',
    drop: 'WCC Campus',
    departureTime: '2027-01-12T11:15:00+05:30',
    farePerSeat: 0,
    totalSeats: 2,
    availableSeats: 2,
    status: 'upcoming',
    isDemo: true,
  },
  {
    id: 'sample-wcc-guindy',
    driverName: 'Sample Driver D',
    pickup: 'WCC Campus',
    drop: 'Guindy National Park',
    departureTime: '2027-01-12T12:00:00+05:30',
    farePerSeat: 0,
    totalSeats: 1,
    availableSeats: 1,
    status: 'upcoming',
    isDemo: true,
  },
];

const normalize = (value: string) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\\s+/g, ' ');

const aliases: Record<string, string> = {
  'womens christian college': 'wcc campus',
  'wcc': 'wcc campus',
  'government museum egmore': 'government museum egmore',
  'egmore museum': 'government museum egmore',
  't nagar': 't nagar',
  'tnagar': 't nagar',
};

const canonical = (value: string) => {
  const key = normalize(value);
  return aliases[key] ?? key;
};

export type DemoRideMatch = {
  ride: Ride;
  score: number;
  reason: string;
};

export function findDemoRideMatches(
  requestedPickup: string,
  requestedDrop: string,
): DemoRideMatch[] {
  const pickup = canonical(requestedPickup);
  const drop = canonical(requestedDrop);

  if (!pickup || !drop) return [];

  return DEMO_RIDES
    .filter(ride => ride.status === 'upcoming' && ride.availableSeats > 0)
    .map(ride => {
      const pickupMatch = canonical(ride.pickup) === pickup;
      const dropMatch = canonical(ride.drop) === drop;
      const score = (pickupMatch ? 50 : 0) + (dropMatch ? 50 : 0);

      return {
        ride,
        score,
        reason: pickupMatch && dropMatch
          ? 'Both sample endpoints match'
          : 'Endpoints do not both match',
      };
    })
    .filter(match => match.score === 100)
    .sort((a, b) => b.score - a.score);
}

export function getDemoRideById(id: string): Ride | undefined {
  return DEMO_RIDES.find(ride => ride.id === id);
}
