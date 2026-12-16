
import React, { useCallback } from 'react';import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import colors from '../../../theme/colors';
import { useRides } from '../../../context/RideContext';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RideResults'
>;

const normalizeLocation = (value: string) =>
  value.normalize('NFKD').toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isWccLocation = (value: string) => {
  const normalized = normalizeLocation(value);
  return normalized === 'wcc' || normalized === 'wcc campus' ||
    normalized.includes('womens christian college') ||
    normalized.includes('369x vcm');
};

const locationMatches = (rideLocation: string, searchLocation: string) => {
  const ride = normalizeLocation(rideLocation);
  const search = normalizeLocation(searchLocation);
  return ride.includes(search) || search.includes(ride) ||
    (isWccLocation(rideLocation) && isWccLocation(searchLocation));
};

const RideResultsScreen = ({ navigation, route }: Props) => {
  const { pickup, drop } = route.params;

  const {
    rides,
    loading,
    error,
    refreshRides,
  } = useRides();

  useFocusEffect(
    useCallback(() => {
      void refreshRides();
    }, [refreshRides]),
  );

  const matchingRides = rides.filter(
    ride =>
      ride.status === 'upcoming' &&
      ride.availableSeats > 0 &&
      locationMatches(ride.pickup, pickup) &&
      locationMatches(ride.drop, drop),
  );

  const renderRideCards = () => {
    if (loading && rides.length === 0) {
      return (
        <View style={styles.stateCard}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateText}>Loading available rides...</Text>
        </View>
      );
    }

    if (error && rides.length === 0) {
      return (
        <View style={styles.stateCard}>
          <Text style={styles.emptyTitle}>Unable to load rides</Text>
          <Text style={styles.stateText}>{error}</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => void refreshRides()}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (matchingRides.length === 0) {
      return (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            No matching demo rides
          </Text>
          <Text style={styles.emptyText}>
            Try another pickup or drop location. The current list
            contains only a few sample rides.
          </Text>
          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => void refreshRides()}
          >
            <Text style={styles.outlineButtonText}>Refresh rides</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return matchingRides.map(ride => (
      <View key={ride.id} style={styles.rideCard}>
        <View style={styles.topRow}>
          <View style={styles.driverBox}>
            <Text style={styles.driver}>{ride.driverName}</Text>
            <Text style={styles.rating}>
              Demo driver · Not verified
            </Text>
          </View>

          <View style={styles.priceBox}>
            <Text style={styles.price}>₹{ride.farePerSeat}</Text>
            <Text style={styles.perPerson}>per seat</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.info}>
          🕒 Departure: {ride.departureTime}
        </Text>

        <Text style={styles.info}>
          📍 {ride.pickup} to {ride.drop}
        </Text>

        <Text style={styles.seats}>
          {ride.availableSeats} demo seat(s) shown
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.navigate('RideDetails', {
              rideId: ride.id,
            })
          }
        >
          <Text style={styles.buttonText}>
            View Ride Details →
          </Text>
        </TouchableOpacity>

        <Text style={styles.notice}>
          Sample ride only. No real ride is available or reserved.
        </Text>
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Available Rides</Text>
        <Text style={styles.subheading}>
          Demo rides matching your search
        </Text>
      </View>

      <View style={styles.routeCard}>
        <Text style={styles.routeLabel}>YOUR ROUTE</Text>
        <Text style={styles.routeText}>● {pickup}</Text>
        <Text style={styles.routeText}>● {drop}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void refreshRides()}
            tintColor={colors.primary}
          />
        }
      >
        {error && rides.length > 0 && (
          <Text style={styles.warningText}>
            Refresh failed: {error}
          </Text>
        )}

        {renderRideCards()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 18,
  },
  back: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 18,
  },
  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.text,
  },
  subheading: {
    color: colors.secondaryText,
    marginTop: 5,
  },
  routeCard: {
    marginHorizontal: 20,
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 15,
  },
  routeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 10,
  },
  routeText: {
    color: colors.text,
    fontSize: 13,
    marginVertical: 4,
  },
  list: {
    padding: 20,
    paddingTop: 15,
    paddingBottom: 30,
    flexGrow: 1,
  },
  rideCard: {
    backgroundColor: colors.white,
    padding: 17,
    borderRadius: 18,
    marginBottom: 15,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  driverBox: {
    flex: 1,
    marginRight: 10,
  },
  driver: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  rating: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 5,
  },
  priceBox: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 21,
    fontWeight: '900',
    color: colors.primary,
  },
  perPerson: {
    fontSize: 10,
    color: colors.secondaryText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 15,
  },
  info: {
    color: colors.text,
    fontSize: 13,
    marginBottom: 9,
  },
  seats: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
  },
  notice: {
    color: colors.warning,
    fontSize: 11,
    marginTop: 10,
  },
  emptyCard: {
    backgroundColor: colors.white,
    padding: 22,
    borderRadius: 16,
    alignItems: 'center',
  },
  stateCard: {
    backgroundColor: colors.white,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  stateText: {
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  warningText: {
    color: colors.warning,
    marginBottom: 12,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 12,
    borderRadius: 12,
    marginTop: 15,
  },
  outlineButtonText: {
    color: colors.primary,
    fontWeight: '700',
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});

export default RideResultsScreen;
