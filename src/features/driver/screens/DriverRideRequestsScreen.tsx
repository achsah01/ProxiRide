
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

import type {
  DriverBooking,
  BookingDecision,
} from '../../../services/api/bookingApi';

const DriverRideRequestsScreen = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<DriverBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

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
          item.email.toLowerCase() === user.email.toLowerCase() &&
          item.role === 'DRIVER',
      );

      if (!driver) {
        throw new Error(
          'Driver account not found in the backend demo users. Try demo.driver@example.com.',
        );
      }

const bookings = await getDriverBookings(driver.id);

      setBookings(bookings);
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

  useFocusEffect(
    useCallback(() => {
      loadRequests().catch(() => undefined);
    }, [loadRequests]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadRequests().catch(() => undefined);
  };

  const submitDecision = async (
    booking: DriverBooking,
    decision: BookingDecision,
  ) => {
    if (!user) {
      setError('Please sign in again.');
      return;
    }

    setProcessingId(booking.id);
    setError(null);

    try {
      const users = await getUsers();

      const driver = users.find(
        item =>
          item.email.toLowerCase() === user.email.toLowerCase() &&
          item.role === 'DRIVER',
      );

      if (!driver) {
        throw new Error('Driver account not found.');
      }

      await decideBooking(booking.id, driver.id, decision);
      await loadRequests();

      Alert.alert(
        'Demo request updated',
        decision === 'ACCEPT'
          ? 'The demo booking has been accepted.'
          : 'The demo booking has been rejected.',
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update this request.',
      );
    } finally {
      setProcessingId(null);
    }
  };

  const confirmDecision = (
    booking: DriverBooking,
    decision: BookingDecision,
  ) => {
    const action = decision === 'ACCEPT' ? 'accept' : 'reject';

    Alert.alert(
      `${decision === 'ACCEPT' ? 'Accept' : 'Reject'} demo request?`,
      `Are you sure you want to ${action} this passenger's demo booking?`,
      [
        { text: 'Go Back', style: 'cancel' },
        {
          text: decision === 'ACCEPT' ? 'Accept' : 'Reject',
          style: decision === 'REJECT' ? 'destructive' : 'default',
          onPress: () => {
            void submitDecision(booking, decision);
          },
        },
      ],
    );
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
        subtitle="Review requests for your demo rides"
      />

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Demo environment</Text>
        <Text style={styles.noticeText}>
          These are test bookings from your local development database.
          They are not verified real-world travel requests.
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
            Passenger demo bookings for your rides will appear here.
          </Text>
        </View>
      ) : (
        bookings.map(booking => {
          const status = booking.status.toUpperCase();
          const isPending = status === 'PENDING';
          const isProcessing = processingId === booking.id;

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

              <Text style={styles.passenger}>
                {booking.passenger?.displayName ?? 'Demo Passenger'}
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
                Fare per seat: ₹{booking.ride.farePerSeat}
              </Text>

              <Text style={styles.bookingId}>
                Booking ID: {booking.id}
              </Text>

              {isPending && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      (processingId !== null) && styles.disabledButton,
                    ]}
                    disabled={true}
                    onPress={() => undefined}
                  >
                    {isProcessing ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Text style={styles.buttonText}>Disabled</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.rejectButton,
                      (processingId !== null) && styles.disabledButton,
                    ]}
                    disabled={true}
                    onPress={() => undefined}
                  >
                    <Text style={styles.buttonText}>Disabled</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })
      )}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Actions disabled</Text>
        <Text style={styles.noticeText}>
          Accepting or rejecting requests is not available in this demo.
        </Text>
      </View>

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
  disabledButton: {
    opacity: 0.5,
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
  footer: {
    color: colors.secondaryText,
    margin: spacing.lg,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default DriverRideRequestsScreen;
