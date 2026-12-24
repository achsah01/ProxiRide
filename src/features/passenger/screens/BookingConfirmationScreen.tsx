
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';

import { useAuth } from '../../../context/AuthContext';
import { getUsers } from '../../../services/api/userApi';
import { createBooking } from '../../../services/api/bookingApi';

import AppHeader from '../../../components/common/AppHeader';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookingConfirmation'
>;

const BookingConfirmationScreen = ({ navigation, route }: Props) => {
  const { ride } = route.params;
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<{
    id: string;
    status: string;
    seats: number;
  } | null>(null);

  const departureDate = new Date(ride.departureTime);

  const formattedDeparture = Number.isNaN(departureDate.getTime())
    ? ride.departureTime
    : departureDate.toLocaleString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });

  const handleCreateBooking = async () => {
    if (loading || booking) {
      return;
    }

    if (!user || user.role !== 'passenger') {
      setError('Please sign in with your passenger account.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const users = await getUsers();

      const passenger = users.find(
        item =>
          item.email.trim().toLowerCase() ===
            user.email.trim().toLowerCase() &&
          item.role === 'PASSENGER',
      );

      if (!passenger) {
        throw new Error(
          'Your passenger account was not found in the backend. Please contact the app team.',
        );
      }

      const response = await createBooking(
        ride.id,
        passenger.id,
        1,
      );

      if (!response.success || !response.booking) {
        throw new Error(
          response.message || 'The server did not confirm the booking.',
        );
      }

      setBooking({
        id: response.booking.id,
        status: response.booking.status,
        seats: response.booking.seats,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit the booking request.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title="Booking request"
        subtitle="Review your selected ride"
      />

      <View style={styles.card}>
        {booking ? (
          <>
            <Text style={styles.successTitle}>
              Booking request submitted
            </Text>

            <Text style={styles.successText}>
              The backend has confirmed that your booking request was created.
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>BOOKING STATUS</Text>
            <Text style={styles.status}>{booking.status}</Text>

            <Text style={styles.label}>BOOKING ID</Text>
            <Text style={styles.value}>{booking.id}</Text>

            <Text style={styles.label}>SEATS REQUESTED</Text>
            <Text style={styles.value}>{booking.seats}</Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('PassengerTabs')}
            >
              <Text style={styles.buttonText}>Return Home</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.heading}>Confirm your ride request</Text>

            <Text style={styles.description}>
              You are requesting one seat on this driver's listed ride.
              Your request will remain pending until the driver responds.
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>DRIVER</Text>
            <Text style={styles.value}>{ride.driver.displayName}</Text>

            <Text style={styles.label}>PICKUP</Text>
            <Text style={styles.value}>{ride.pickup}</Text>

            <Text style={styles.label}>DROP</Text>
            <Text style={styles.value}>{ride.drop}</Text>

            <Text style={styles.label}>DEPARTURE</Text>
            <Text style={styles.value}>{formattedDeparture}</Text>

            <Text style={styles.label}>AVAILABLE SEATS</Text>
            <Text style={styles.value}>{ride.availableSeats}</Text>

            <Text style={styles.label}>DRIVER'S LISTED FARE PER SEAT</Text>
            <Text style={styles.price}>₹{ride.farePerSeat}</Text>

            <Text style={styles.description}>
              This is the driver's listed fare, not a calculated
              passenger-specific fare. Payment is not processed here.
            </Text>

            {error && (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                (loading || ride.availableSeats < 1 ||
                  ride.status !== 'UPCOMING') && styles.disabledButton,
              ]}
              disabled={
                loading ||
                ride.availableSeats < 1 ||
                ride.status !== 'UPCOMING'
              }
              onPress={handleCreateBooking}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>
                  Submit Booking Request
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              disabled={loading}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.secondaryButtonText}>
                Go Back
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Important</Text>
        <Text style={styles.noticeText}>
          A successful request creates a pending booking and reserves
          a seat on the backend. It does not mean the driver has accepted
          your request. No payment or boarding PIN is generated here.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.white,
    margin: spacing.lg,
    padding: spacing.xl,
    borderRadius: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  description: {
    color: colors.secondaryText,
    lineHeight: 20,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  label: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    marginTop: spacing.lg,
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  price: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  successTitle: {
    color: colors.success,
    fontSize: 21,
    fontWeight: '800',
  },
  successText: {
    color: colors.secondaryText,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  status: {
    color: colors.warning,
    fontSize: 18,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: colors.background,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontWeight: '800',
  },
  errorCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.md,
    borderRadius: 10,
    marginTop: spacing.lg,
  },
  errorText: {
    color: colors.danger,
    lineHeight: 20,
  },
  noticeCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
    padding: spacing.lg,
    borderRadius: 14,
  },
  noticeTitle: {
    color: colors.warning,
    fontWeight: '800',
  },
  noticeText: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 19,
    marginTop: spacing.sm,
  },
});

export default BookingConfirmationScreen;
