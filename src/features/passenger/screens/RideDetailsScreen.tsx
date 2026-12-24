
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';


import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RideDetails'
>;

const RideDetailsScreen = ({ navigation, route }: Props) => {
  const { ride } = route.params;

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

  const canRequestBooking =
    ride.status === 'UPCOMING' && ride.availableSeats > 0;

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Ride Details</Text>
        <Text style={styles.subheading}>
          Information from the available ride listing
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>DRIVER</Text>
        <Text style={styles.driver}>{ride.driver.displayName}</Text>
        <Text style={styles.infoNotice}>
          Driver information from the ride listing
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>ROUTE</Text>
        <Text style={styles.route}>{ride.pickup}</Text>
        <Text style={styles.routeArrow}>↓</Text>
        <Text style={styles.route}>{ride.drop}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DEPARTURE</Text>
        <Text style={styles.value}>{formattedDeparture}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>AVAILABLE SEATS</Text>
        <Text style={styles.value}>{ride.availableSeats}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DRIVER'S LISTED FARE PER SEAT</Text>
        <Text style={styles.price}>₹{ride.farePerSeat}</Text>
        <Text style={styles.infoNotice}>
          This is the driver's listed fare, not a calculated passenger-specific fare.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>ROUTE MATCH</Text>
        <Text style={styles.value}>
          {Math.round(ride.match.score)}% match
        </Text>
      </View>

      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Booking information</Text>
        <Text style={styles.noticeText}>
          These details come from the ride search results. A booking has not
          yet been requested, and no seat has been reserved.
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.button,
            !canRequestBooking && styles.disabledButton,
          ]}
          disabled={!canRequestBooking}
          onPress={() =>
            navigation.navigate('BookingConfirmation', { ride })
          }
        >
          <Text style={styles.buttonText}>
            {canRequestBooking ? 'Request This Ride' : 'Ride not available'}
          </Text>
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
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    padding: spacing.xl,
    borderRadius: 18,
  },
  label: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  driver: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  infoNotice: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  route: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  routeArrow: {
    color: colors.primary,
    fontSize: 20,
    marginTop: spacing.xs,
  },
  value: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  price: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  noticeCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 14,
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
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: colors.disabled,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default RideDetailsScreen;
