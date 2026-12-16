
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { getRides } from '../services/api/rideApi';
import type { ApiRide } from '../services/api/rideApi';
import type { Ride, RideStatus } from '../types/ride';

type RideContextType = {
  rides: Ride[];
  loading: boolean;
  error: string | null;
  getRideById: (id: string) => Ride | undefined;
  refreshRides: () => Promise<void>;
};
function mapRideStatus(status: string): RideStatus {
  switch (status.toUpperCase()) {
    case 'UPCOMING':
      return 'upcoming';
    case 'IN_PROGRESS':
      return 'in-progress';
    case 'COMPLETED':
      return 'completed';
    case 'CANCELLED':
      return 'cancelled';
    default:
      return 'upcoming';
  }
}
const RideContext = createContext<RideContextType | undefined>(undefined);

function mapApiRide(apiRide: ApiRide): Ride {
  return {
    id: apiRide.id,
    driverName: apiRide.driver?.displayName ?? 'Demo Driver',
    pickup: apiRide.pickup,
    drop: apiRide.drop,
    departureTime: apiRide.departureTime,
    farePerSeat: apiRide.farePerSeat,
    totalSeats: apiRide.totalSeats,
    availableSeats: apiRide.availableSeats,
    status: mapRideStatus(apiRide.status),
    isDemo: true,
  };
}

export function RideProvider({ children }: { children: ReactNode }) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshRides = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const apiRides = await getRides();
      setRides(apiRides.map(mapApiRide));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load rides. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  refreshRides().catch(() => undefined);
}, [refreshRides]);

  const getRideById = useCallback(
    (id: string) => rides.find(ride => ride.id === id),
    [rides],
  );

  return (
    <RideContext.Provider
      value={{
        rides,
        loading,
        error,
        getRideById,
        refreshRides,
      }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRides() {
  const context = useContext(RideContext);

  if (!context) {
    throw new Error('useRides must be used inside RideProvider');
  }

  return context;
}
