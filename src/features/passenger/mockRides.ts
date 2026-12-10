export type Ride = {
  id: string;
  driver: string;
  rating: string;
  vehicle: string;
  vehicleNumber: string;
  pickup: string;
  drop: string;
  departure: string;
  arrival: string;
  price: number;
  seats: number;
  verified: boolean;
};

export const mockRides: Ride[] = [
  {
    id: 'ride1',
    driver: 'Ananya',
    rating: '4.9',
    vehicle: 'Scooter',
    vehicleNumber: 'TN XX AB 1234',
    pickup: 'Main Campus Gate',
    drop: 'City Bus Stand',
    departure: '09:30 AM',
    arrival: '10:00 AM',
    price: 40,
    seats: 2,
    verified: true,
  },
  {
    id: 'ride2',
    driver: 'Priya',
    rating: '4.8',
    vehicle: 'Bike',
    vehicleNumber: 'TN XX CD 5678',
    pickup: 'College Entrance',
    drop: 'Central Railway Station',
    departure: '10:15 AM',
    arrival: '10:45 AM',
    price: 60,
    seats: 1,
    verified: true,
  },
  {
    id: 'ride3',
    driver: 'Meera',
    rating: '4.7',
    vehicle: 'Scooter',
    vehicleNumber: 'TN XX EF 9012',
    pickup: 'Main Campus Gate',
    drop: 'Shopping Centre',
    departure: '11:00 AM',
    arrival: '11:25 AM',
    price: 35,
    seats: 2,
    verified: true,
  },
];