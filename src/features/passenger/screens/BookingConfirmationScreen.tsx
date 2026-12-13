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

import { useRides } from '../../../context/RideContext';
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

const BookingConfirmationScreen = ({
  navigation,
  route,
}: Props) => {
  const { rideId } = route.params;

  const { getRideById, refreshRides } = useRides();
  const { user } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [bookingCreated, setBookingCreated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ride = getRideById(rideId);

  const handleCreateBooking = async () => {
    if (!user || user.role !== 'passenger') {
      setError('Please sign in with a passenger account to continue.');
      return;
    }

    if (!ride || ride.status !== 'upcoming' || ride.availableSeats < 1) {
      setError('This demo ride is no longer available.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Find the matching demo passenger in the backend.
      const users = await getUsers();

      const passenger = users.find(
        item =>
          item.email.toLowerCase() === user.email.toLowerCase() &&
          item.role === 'PASSENGER',
      );

      if (!passenger) {
        throw new Error(
          'This email was not found in the backend demo users. Sign in using demo.passenger@example.com for this test.',
        );
      }

      // Create a pending demo booking for one seat.
      await createBooking(ride.id, passenger.id, 1);

      setBookingCreated(true);

      // Reload rides so the displayed seat count is updated.
      await refreshRides();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create the demo booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!ride) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <AppHeader
          title="Booking preview"
          subtitle="Review your selected ride"
        />

        <View style={styles.card}>
          <Text style={styles.heading}>Ride not found</Text>
          <Text style={styles.description}>
            This sample ride could not be found. Please return to the ride
            results and select another one.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const isAvailable =
    ride.status === 'upcoming' && ride.availableSeats > 0;

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Booking Preview</Text>
        <Text style={styles.subheading}>
          Review the sample ride information
        </Text>
      </View>

      <View style={styles.successCard}>
        <Text style={styles.successIcon}>
          {bookingCreated ? '✓' : '○'}
        </Text>

        <Text style={styles.successTitle}>
          {bookingCreated ? 'Demo booking created' : 'Ride selected'}
        </Text>

        <Text style={styles.successText}>
          {bookingCreated
            ? 'Your pending demo booking has been saved in the development database.'
            : 'Review the ride details before creating a demo booking.'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Ride information</Text>

        <Text style={styles.label}>RIDE ID</Text>
        <Text style={styles.value}>{ride.id}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DRIVER</Text>
        <Text style={styles.value}>{ride.driverName}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>PICKUP</Text>
        <Text style={styles.value}>{ride.pickup}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DROP</Text>
        <Text style={styles.value}>{ride.drop}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DEPARTURE</Text>
        <Text style={styles.value}>{ride.departureTime}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>FARE PER SEAT</Text>
        <Text style={styles.price}>₹{ride.farePerSeat}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>AVAILABLE DEMO SEATS</Text>
        <Text style={styles.value}>{ride.availableSeats}</Text>
      </View>

      <View style={styles.pinCard}>
        <Text style={styles.pinTitle}>Boarding PIN</Text>
        <Text style={styles.pinValue}>------</Text>
        <Text style={styles.pinDescription}>
          No boarding PIN is issued in this demo. A real PIN should only
          be generated by a properly secured backend after booking approval.
        </Text>
      </View>

      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Demonstration only</Text>
        <Text style={styles.noticeText}>
          This creates a test booking in your local development database.
          It does not arrange a real journey, process payment, issue a
          boarding PIN, or verify anyone's identity. Do not use this demo
          to arrange actual travel.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.availability}>
          {isAvailable
            ? 'This sample ride is marked as available.'
            : 'This sample ride is currently unavailable.'}
        </Text>

        {!bookingCreated && (
          <TouchableOpacity
            style={[
              styles.button,
              (!isAvailable || submitting) && styles.disabledButton,
            ]}
            onPress={handleCreateBooking}
            disabled={!isAvailable || submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Create Demo Booking</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.popToTop()}
        >
          <Text style={styles.secondaryButtonText}>Return to Home</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.xl,
  },
  back: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  heading: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '800',
  },
  subheading: {
    color: colors.secondaryText,
    marginTop: spacing.xs,
  },
  successCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    alignItems: 'center',
  },
  successIcon: {
    color: colors.success,
    fontSize: 30,
    fontWeight: '900',
  },
  successTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  successText: {
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.xl,
    borderRadius: 16,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  price: {
    color: colors.primary,
    fontSize: 23,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  pinCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    alignItems: 'center',
  },
  pinTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  pinValue: {
    color: colors.primary,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 7,
    marginVertical: spacing.md,
  },
  pinDescription: {
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 19,
    fontSize: 12,
  },
  errorCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 19,
  },
  noticeCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  noticeTitle: {
    color: colors.warning,
    fontWeight: '800',
    fontSize: 15,
  },
  noticeText: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  availability: {
    color: colors.secondaryText,
    fontSize: 12,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.md,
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
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 15,
  },
  description: {
    color: colors.secondaryText,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
});

export default BookingConfirmationScreen;