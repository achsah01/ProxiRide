export type RideStatus =
  | 'upcoming'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export type Ride = {
  id: string;
  driverName: string;
  pickup: string;
  drop: string;
  departureTime: string;
  farePerSeat: number;
  totalSeats: number;
  availableSeats: number;
  status: RideStatus;
  isDemo: true;
};