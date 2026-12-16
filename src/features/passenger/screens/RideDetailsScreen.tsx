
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

import { useRides } from '../../../context/RideContext';
import AppHeader from '../../../components/common/AppHeader';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import GoogleRouteCard from '../components/GoogleRouteCard';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RideDetails'
>;

const RideDetailsScreen = ({ navigation, route }: Props) => {
  const { rideId } = route.params;
  const { getRideById } = useRides();

  const ride = getRideById(rideId);

  if (!ride) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <AppHeader title="Ride details" subtitle="Ride information" />

        <View style={styles.messageCard}>
          <Text style={styles.messageTitle}>Ride not found</Text>
          <Text style={styles.message}>
            This ride may no longer be available in the demo list.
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

  const canPreviewBooking =
    ride.status === 'upcoming' && ride.availableSeats > 0;

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Ride Details</Text>
        <Text style={styles.subheading}>
          Review this sample ride before continuing
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>DRIVER</Text>
        <Text style={styles.driver}>{ride.driverName}</Text>
        <Text style={styles.demoNotice}>
          Demo driver · Identity not verified
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>ROUTE</Text>
        <Text style={styles.route}>{ride.pickup}</Text>
        <Text style={styles.routeArrow}>↓</Text>
        <Text style={styles.route}>{ride.drop}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>DEPARTURE</Text>
        <Text style={styles.value}>{ride.departureTime}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>AVAILABLE DEMO SEATS</Text>
        <Text style={styles.value}>{ride.availableSeats}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>FARE PER SEAT</Text>
        <Text style={styles.price}>₹{ride.farePerSeat}</Text>
      </View>

      <GoogleRouteCard pickup={ride.pickup} drop={ride.drop} />

      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Demo information</Text>
        <Text style={styles.noticeText}>
          This ride is sample data. No real driver, vehicle, booking,
          payment, or seat reservation has been verified or created.
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.button,
            !canPreviewBooking && styles.disabledButton,
          ]}
          disabled={!canPreviewBooking}
          onPress={() =>
            navigation.navigate('BookingConfirmation', {
              rideId: ride.id,
            })
          }
        >
          <Text style={styles.buttonText}>
            {canPreviewBooking ? 'Continue to Booking Preview' : 'Not Available'}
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
  demoNotice: {
    color: colors.warning,
    fontSize: 12,
    marginTop: spacing.xs,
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
  },
  messageCard: {
    margin: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  messageTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  message: {
    color: colors.secondaryText,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
});

export default RideDetailsScreen;
