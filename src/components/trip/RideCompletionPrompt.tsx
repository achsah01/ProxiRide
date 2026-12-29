import { useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import {
  acknowledgePayment,
  getPassengerBookings,
} from '../../services/api/bookingApi';
import { showError } from '../../utils/trip';

// Watches from every passenger tab and asks for payment when a trip ends.
const RideCompletionPrompt = () => {
  const { user } = useAuth();
  const showing = useRef<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'passenger') return;

    const check = async () => {
      if (showing.current) return;
      const bookings = await getPassengerBookings(user.id);
      const unpaid = bookings.find(
        b => b.status === 'COMPLETED' && !b.paymentAcknowledgedAt,
      );
      if (!unpaid || showing.current) return;

      showing.current = unpaid.id;
      Alert.alert(
        'Ride completed',
        `Please pay ₹${unpaid.passengerFare ?? unpaid.ride.farePerSeat} to ${
          unpaid.ride.driver.displayName
        }.`,
        [
          {
            text: 'OK',
            onPress: () => {
              acknowledgePayment(unpaid.id, user.id)
                .catch(showError('Could not update the ride'))
                .finally(() => {
                  showing.current = null;
                });
            },
          },
        ],
        { cancelable: false },
      );
    };

    // Connection errors are already shown on the screens themselves.
    const run = () => check().catch(() => undefined);
    run();
    const timer = setInterval(run, 8000);
    return () => clearInterval(timer);
  }, [user]);

  return null;
};

export default RideCompletionPrompt;
