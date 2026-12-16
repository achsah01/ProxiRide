
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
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
  getRides,
  updateRideStatus,
  type ApiRide,
  type RideLifecycleStatus,
} from '../../../services/api/rideApi';

const DriverManageRidesScreen = () => {
  const { user } = useAuth();

  const [rides, setRides] = useState<ApiRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [driverId, setDriverId] = useState<string | null>(null);
  const [updatingRideId, setUpdatingRideId] = useState<string | null>(null);

  const loadRides = useCallback(async () => {
    if (!user || user.role !== 'driver') {
      setError('Please sign in with a driver account.');
      setRides([]);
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
          'Driver account not found. Try demo.driver@example.com.',
        );
      }

      setDriverId(driver.id);
      const allRides = await getRides();

      const ownRides = allRides.filter(
        ride => ride.driverId === driver.id,
      );

      setRides(ownRides);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your rides. Please try again.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadRides();
    }, [loadRides]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    void loadRides();
  };

  const handleRideAction = async (ride: ApiRide, status: RideLifecycleStatus) => {
    if (!driverId) {
      setError('Driver account could not be identified. Refresh and try again.');
      return;
    }
    setUpdatingRideId(ride.id);
    setError(null);
    try {
      await updateRideStatus(ride.id, driverId, status);
      await loadRides();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update this ride.');
    } finally {
      setUpdatingRideId(null);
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
      case 'UPCOMING':
        return colors.success;
      case 'IN_PROGRESS':
        return colors.warning;
      case 'COMPLETED':
        return colors.secondaryText;
      case 'CANCELLED':
        return colors.danger;
      default:
        return colors.primary;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title="Manage Rides"
        subtitle="Your upcoming demonstration rides"
      />

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Demo environment</Text>
          <Text style={styles.noticeText}>
            These records are loaded from your local development
            database. They are not verified real-world rides.
          </Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />
            <Text style={styles.emptyText}>Loading your rides...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.error}>{error}</Text>
            <Text
              style={styles.retry}
              onPress={handleRefresh}
            >
              Tap here to retry
            </Text>
          </View>
        ) : rides.length > 0 ? (
          rides.map(ride => (
            <View key={ride.id} style={styles.card}>
              <Text style={styles.rideId}>
                {ride.id} · DEMO
              </Text>

              <Text style={styles.route}>
                {ride.pickup} → {ride.drop}
              </Text>

              <Text style={styles.detail}>
                Departure: {formatDeparture(ride.departureTime)}
              </Text>

              <Text style={styles.detail}>
                Fare per seat: ₹{ride.farePerSeat}
              </Text>

              <Text style={styles.detail}>
                Total seats: {ride.totalSeats}
              </Text>

              <Text style={styles.detail}>
                Available seats: {ride.availableSeats}
              </Text>

              <View
                style={[
                  styles.statusBox,
                  {
                    borderColor: getStatusColor(ride.status),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.status,
                    { color: getStatusColor(ride.status) },
                  ]}
                >
                  {ride.status.toUpperCase()}
                </Text>
              </View>

              <Text style={styles.noticeTextSmall}>
                Demo record belonging to this driver account.
                Seat availability is calculated by the backend.
              </Text>

              {ride.status === 'UPCOMING' && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    disabled={updatingRideId !== null}
                    onPress={() => void handleRideAction(ride, 'IN_PROGRESS')}
                  >
                    <Text style={styles.actionButtonText}>
                      {updatingRideId === ride.id ? 'Updating…' : 'Start Trip'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelAction]}
                    disabled={updatingRideId !== null}
                    onPress={() => void handleRideAction(ride, 'CANCELLED')}
                  >
                    <Text style={styles.actionButtonText}>Cancel Ride</Text>
                  </TouchableOpacity>
                </View>
              )}
              {ride.status === 'IN_PROGRESS' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.completeAction]}
                  disabled={updatingRideId !== null}
                  onPress={() => void handleRideAction(ride, 'COMPLETED')}
                >
                  <Text style={styles.actionButtonText}>
                    {updatingRideId === ride.id ? 'Updating…' : 'Complete Trip'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              No upcoming rides
            </Text>
            <Text style={styles.emptyText}>
              Rides created by this driver will appear here.
            </Text>
          </View>
        )}

        <Text style={styles.footer}>
          Pull down to refresh your ride list.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  notice: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 14,
    marginBottom: spacing.md,
  },
  noticeTitle: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  noticeText: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.md,
  },
  rideId: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  route: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  detail: {
    color: colors.secondaryText,
    fontSize: 13,
    marginTop: spacing.sm,
  },
  statusBox: {
    alignSelf: 'flex-start',
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.md,
  },
  status: {
    fontWeight: '800',
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelAction: {
    backgroundColor: colors.danger,
  },
  completeAction: {
    marginTop: spacing.md,
    backgroundColor: colors.success,
  },
  actionButtonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 12,
  },
  noticeTextSmall: {
    color: colors.warning,
    fontSize: 11,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  center: {
    alignItems: 'center',
    padding: spacing.xxxl,
  },
  emptyCard: {
    backgroundColor: colors.white,
    padding: spacing.xl,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    lineHeight: 20,
  },
  retry: {
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.md,
  },
  footer: {
    color: colors.secondaryText,
    marginTop: spacing.md,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default DriverManageRidesScreen;
