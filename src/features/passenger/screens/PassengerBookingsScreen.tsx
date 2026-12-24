
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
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
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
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
          'Passenger account not found in the backend.',
        );
      }

const passengerBookings = await getPassengerBookings(passenger.id);

setBookings(passengerBookings);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your bookings.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);
  const handleCancelBooking = async (bookingId: string) => {
    if (!user || user.role !== 'passenger') {
      Alert.alert('Unable to cancel', 'Please sign in with your passenger account.');
      return;
    }

    setCancellingBookingId(bookingId);

    try {
      const users = await getUsers();

      const passenger = users.find(
        item =>
          item.email.trim().toLowerCase() ===
            user.email.trim().toLowerCase() &&
          item.role === 'PASSENGER',
      );

      if (!passenger) {
        throw new Error('Passenger account not found in the backend.');
      }

      const response = await cancelBooking(bookingId, passenger.id);

      if (!response.success) {
        throw new Error(response.message || 'Cancellation was unsuccessful.');
      }

      Alert.alert(
        'Booking cancelled',
        'Your booking has been cancelled and the booking list will be refreshed.',
      );

      await loadBookings();
    } catch (err) {
      Alert.alert(
        'Cancellation failed',
        err instanceof Error ? err.message : 'Unable to cancel this booking.',
      );
    } finally {
      setCancellingBookingId(null);
    }
  };
  useFocusEffect(
    useCallback(() => {
      loadBookings().catch(() => undefined);
    }, [loadBookings]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadBookings().catch(() => undefined);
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
        subtitle="Your ride activity"
      />

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Booking Information</Text>
<Text style={styles.noticeText}>
  Pending requests are awaiting the driver's response.
  Confirm your travel details directly before travelling.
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
            Your booking requests will appear here.
          </Text>
        </View>
      ) : (
        bookings.map(booking => {
          const status = booking.status.toUpperCase();

          return (
            <View key={booking.id} style={styles.card}>
              <Text
                style={[
                  styles.status,
                  { color: getStatusColor(status) },
                ]}
              >
                {status}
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
                Driver's listed fare per seat: ₹{booking.ride.farePerSeat}
              </Text>

              <Text style={styles.bookingId}>
                Booking ID: {booking.id}
              </Text>
              {(status === 'PENDING' || status === 'ACCEPTED') && (
  <TouchableOpacity
    style={[
      styles.cancelButton,
      cancellingBookingId !== null && styles.disabledButton,
    ]}
    disabled={cancellingBookingId !== null}
    onPress={() =>
      Alert.alert(
        'Cancel booking?',
        'Are you sure you want to cancel this booking? The reserved seat will be released if cancellation succeeds.',
        [
          {
            text: 'Keep booking',
            style: 'cancel',
          },
          {
            text: 'Cancel booking',
            style: 'destructive',
            onPress: () => {
              handleCancelBooking(booking.id).catch(() => undefined);
            },
          },
        ],
      )
    }
  >
    <Text style={styles.cancelButtonText}>
      {cancellingBookingId === booking.id
        ? 'Cancelling...'
        : 'Cancel Booking'}
    </Text>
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
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    color: colors.secondaryText,
    margin: spacing.lg,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default PassengerBookingsScreen;
