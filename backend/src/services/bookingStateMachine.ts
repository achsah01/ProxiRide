import { HttpError } from './httpError';

export type BookingState =
  | 'PENDING' // "requested"
  | 'ACCEPTED'
  | 'REJECTED' // "declined"
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type Actor = 'RIDER' | 'DRIVER' | 'SYSTEM';

// Every allowed move and who may make it. Anything else is a 409.
const TRANSITIONS: Record<BookingState, Partial<Record<BookingState, Actor[]>>> = {
  PENDING: {
    ACCEPTED: ['DRIVER'],
    REJECTED: ['DRIVER', 'SYSTEM'],
    CANCELLED: ['RIDER', 'DRIVER', 'SYSTEM'],
  },
  ACCEPTED: {
    IN_PROGRESS: ['DRIVER'],
    CANCELLED: ['RIDER', 'DRIVER'],
  },
  IN_PROGRESS: { COMPLETED: ['DRIVER'] },
  REJECTED: {},
  COMPLETED: {},
  CANCELLED: {},
};

export const canTransition = (from: BookingState, to: BookingState, actor: Actor) =>
  TRANSITIONS[from][to]?.includes(actor) ?? false;

export const assertTransition = (from: BookingState, to: BookingState, actor: Actor) => {
  if (!canTransition(from, to, actor)) {
    throw new HttpError(
      409,
      `This booking is ${from.toLowerCase().replace('_', ' ')} and cannot be changed that way.`,
    );
  }
};

export const isChatOpen = (status: string) =>
  status === 'ACCEPTED' || status === 'IN_PROGRESS';

export const QUICK_STATUSES = [
  'AT_PICKUP',
  'RUNNING_5_MIN_LATE',
  'ON_THE_WAY',
  'WAITING_AT_GATE',
];
