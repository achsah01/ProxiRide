
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import AppHeader from '../../../components/common/AppHeader';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import { useAuth } from '../../../context/AuthContext';
import { getUsers } from '../../../services/api/userApi';
import {
  getPassengerBookings,
  cancelBooking,
} from '../../../services/api/bookingApi';

import type { PassengerBooking } from '../../../services/api/bookingApi';

const PassengerBookingsScreen = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<PassengerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!user || user.role !== 'passenger') {
      setError('Please sign in with a passenger account.');
      setBookings([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    setError(null);

    try {
      const users = await getUsers();

      const passenger = users.find(
        item =>
          item.email.toLowerCase() === user.email.toLowerCase() &&
          item.role === 'PASSENGER',
      );

      if (!passenger) {
        throw new Error(
          'Passenger account not found in the backend demo users.',
        );
      }

const bookings = await getPassengerBookings(passenger.id);

      setBookings(bookings);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your demo bookings.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadBookings().catch(() => undefined);
    }, [loadBookings]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadBookings().catch(() => undefined);
  };

  const handleCancel = async (bookingId: string) => {
    if (!user) {
      setError('Please sign in again.');
      return;
    }

    setCancellingId(bookingId);
    setError(null);

    try {
      const users = await getUsers();

      const passenger = users.find(
        item =>
          item.email.toLowerCase() === user.email.toLowerCase() &&
          item.role === 'PASSENGER',
      );

      if (!passenger) {
        throw new Error('Passenger account not found.');
      }

      await cancelBooking(bookingId, passenger.id);
      await loadBookings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to cancel this demo booking.',
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDeparture = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACCEPTED':
        return colors.success;
      case 'REJECTED':
      case 'CANCELLED':
        return colors.danger;
      case 'PENDING':
        return colors.warning;
      default:
        return colors.secondaryText;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
    >
      <AppHeader
        title="My bookings"
        subtitle="Your demo ride activity"
      />

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Demo environment</Text>
        <Text style={styles.noticeText}>
          These records come from your local development database.
          They do not represent confirmed real-world travel arrangements.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.message}>Loading your bookings...</Text>
        </View>
      ) : error ? (
        <View style={styles.card}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={handleRefresh}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.message}>
            Your demo bookings will appear here after you create one.
          </Text>
        </View>
      ) : (
        bookings.map(booking => {
          const status = booking.status.toUpperCase();
          const canCancel =
            status === 'PENDING' || status === 'ACCEPTED';

          return (
            <View key={booking.id} style={styles.card}>
              <Text
                style={[
                  styles.status,
                  { color: getStatusColor(status) },
                ]}
              >
                {status} · DEMO
              </Text>

              <Text style={styles.route}>
                {booking.ride.pickup} → {booking.ride.drop}
              </Text>

              <Text style={styles.detail}>
                Departure: {formatDeparture(
                  booking.ride.departureTime,
                )}
              </Text>

              <Text style={styles.detail}>
                Seats: {booking.seats}
              </Text>

              <Text style={styles.detail}>
                Fare per seat: ₹{booking.ride.farePerSeat}
              </Text>

              <Text style={styles.bookingId}>
                Booking ID: {booking.id}
              </Text>

              {canCancel && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setError('Cancellation is disabled in this demonstration.')}
                  disabled={true}
                >
                  {cancellingId === booking.id ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.cancelButtonText}>
                      Cancellation disabled in demo
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          );
        })
      )}

      <Text style={styles.footer}>
        Pull down to refresh your booking list.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notice: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 14,
  },
  noticeTitle: {
    color: colors.warning,
    fontWeight: '800',
    fontSize: 14,
  },
  noticeText: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
  },
  status: {
    fontSize: 12,
    fontWeight: '800',
  },
  route: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  detail: {
    color: colors.secondaryText,
    marginTop: spacing.sm,
    fontSize: 13,
  },
  bookingId: {
    color: colors.secondaryText,
    fontSize: 10,
    marginTop: spacing.md,
  },
  center: {
    alignItems: 'center',
    padding: spacing.xxxl,
  },
  message: {
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 20,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
    lineHeight: 20,
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: 10,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
  },
  cancelButton: {
    backgroundColor: colors.danger,
    padding: spacing.md,
    borderRadius: 10,
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.white,
    fontWeight: '800',
  },
  footer: {
    color: colors.secondaryText,
    margin: spacing.lg,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default PassengerBookingsScreen;
