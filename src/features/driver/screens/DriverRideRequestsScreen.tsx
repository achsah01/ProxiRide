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
  getDriverBookings,
  decideBooking,
} from '../../../services/api/bookingApi';

import type { DriverBooking } from '../../../services/api/bookingApi';

const DriverRideRequestsScreen = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<DriverBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingBookingId, setProcessingBookingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!user || user.role !== 'driver') {
      setError('Please sign in with a driver account.');
      setBookings([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    setError(null);

    try {
      const users = await getUsers();

const driver = users.find(
  item =>
    item.email.trim().toLowerCase() ===
      user.email.trim().toLowerCase() &&
    item.role === 'DRIVER',
);

      if (!driver) {
        throw new Error(
          'Driver account not found in the backend.',
        );
      }

const driverBookings = await getDriverBookings(driver.id);
setBookings(driverBookings);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load passenger requests.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);
  const handleBookingDecision = async (
    bookingId: string,
    decision: 'ACCEPT' | 'REJECT',
  ) => {
    if (!user || user.role !== 'driver') {
      Alert.alert('Unable to continue', 'Please sign in with your driver account.');
      return;
    }

    setProcessingBookingId(bookingId);

    try {
      const users = await getUsers();

      const driver = users.find(
        item =>
          item.email.trim().toLowerCase() ===
            user.email.trim().toLowerCase() &&
          item.role === 'DRIVER',
      );

      if (!driver) {
        throw new Error('Driver account not found in the backend.');
      }

      const response = await decideBooking(
        bookingId,
        driver.id,
        decision,
      );

      if (!response.success) {
        throw new Error(
          response.message || 'Unable to update this booking.',
        );
      }

      Alert.alert(
        decision === 'ACCEPT' ? 'Request accepted' : 'Request rejected',
        decision === 'ACCEPT'
          ? 'The booking request has been accepted. Contact the passenger to coordinate travel details.'
          : 'The booking request has been rejected.',
      );

      await loadRequests();
    } catch (err) {
      Alert.alert(
        'Action failed',
        err instanceof Error
          ? err.message
          : 'Unable to process this booking request.',
      );
    } finally {
      setProcessingBookingId(null);
    }
  };
  useFocusEffect(
    useCallback(() => {
      loadRequests().catch(() => undefined);
    }, [loadRequests]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadRequests().catch(() => undefined);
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
  title="Passenger requests"
  subtitle="Review booking requests for your rides"
/>

<View style={styles.notice}>
  <Text style={styles.noticeTitle}>Booking information</Text>
  <Text style={styles.noticeText}>
    Review passenger details and respond to pending booking requests.
    An accepted request does not replace direct coordination with
    the passenger about travel arrangements.
  </Text>
</View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.message}>Loading requests...</Text>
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
          <Text style={styles.emptyTitle}>No requests yet</Text>
          <Text style={styles.message}>
            Booking requests for your rides will appear here.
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

              <Text style={styles.passenger}>
                {booking.passenger?.displayName ?? 'Passenger'}
              </Text>

              <Text style={styles.detail}>
                Pickup: {booking.ride.pickup}
              </Text>

              <Text style={styles.detail}>
                Drop: {booking.ride.drop}
              </Text>

              <Text style={styles.detail}>
                Departure: {formatDeparture(
                  booking.ride.departureTime,
                )}
              </Text>

              <Text style={styles.detail}>
                Seats requested: {booking.seats}
              </Text>

              <Text style={styles.detail}>
                Driver's listed fare per seat: ₹{booking.ride.farePerSeat}
              </Text>

              <Text style={styles.bookingId}>
                Booking ID: {booking.id}
              </Text>
              {status === 'PENDING' && (
  <View style={styles.actions}>
    <TouchableOpacity
      style={[
        styles.acceptButton,
        processingBookingId !== null && styles.disabledButton,
      ]}
      disabled={processingBookingId !== null}
      onPress={() =>
        Alert.alert(
          'Accept booking?',
          'Do you want to accept this passenger booking request?',
          [
            { text: 'Go back', style: 'cancel' },
            {
              text: 'Accept',
              onPress: () => {
                handleBookingDecision(booking.id, 'ACCEPT').catch(
                  () => undefined,
                );
              },
            },
          ],
        )
      }
    >
      <Text style={styles.actionButtonText}>
        {processingBookingId === booking.id
          ? 'Processing...'
          : 'Accept'}
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[
        styles.rejectButton,
        processingBookingId !== null && styles.disabledButton,
      ]}
      disabled={processingBookingId !== null}
      onPress={() =>
        Alert.alert(
          'Reject booking?',
          'Are you sure you want to reject this passenger booking request?',
          [
            { text: 'Go back', style: 'cancel' },
            {
              text: 'Reject',
              style: 'destructive',
              onPress: () => {
                handleBookingDecision(booking.id, 'REJECT').catch(
                  () => undefined,
                );
              },
            },
          ],
        )
      }
    >
      <Text style={styles.actionButtonText}>Reject</Text>
    </TouchableOpacity>
  </View>
)}
            </View>
          );
        })
      )}

      <Text style={styles.footer}>
        Pull down to refresh the request list.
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
  passenger: {
    color: colors.text,
    fontSize: 18,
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
    actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: colors.success,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: colors.danger,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: {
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

export default DriverRideRequestsScreen;
