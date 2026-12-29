
import React, { useState } from 'react';
import {
  Alert,
  Text,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverField,
} from '../components/DriverUI';
import { canPublishRides } from '../driverStatus';
import colors from '../../../theme/colors';
import { useAuth } from '../../../context/AuthContext';
import { createRide } from '../../../services/api/rideApi';

type Props = NativeStackScreenProps<RootStackParamList, 'OfferRide'>;

const OfferRideScreen = ({ navigation }: Props) => {
  const { user } = useAuth();

  const [pickup, setPickup] = useState("Women's Christian College, Chennai");
  const [drop, setDrop] = useState('');
  const [departure, setDeparture] = useState('');
  const [seats, setSeats] = useState('');
  const [price, setPrice] = useState('');
  const [publishing, setPublishing] = useState(false);

  const handlePublish = async () => {
    if (!canPublishRides) {
      Alert.alert(
        'Verification required',
        'Both your licence and vehicle must be approved before publishing.',
      );
      return;
    }

    if (!user || user.role !== 'driver') {
      Alert.alert(
        'Driver account required',
        'Please sign in using a driver account.',
      );
      return;
    }

    if (
      !pickup.trim() ||
      !drop.trim() ||
      !departure.trim() ||
      !seats.trim() ||
      !price.trim()
    ) {
      Alert.alert(
        'Missing details',
        'Please complete all ride details.',
      );
      return;
    }

    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) {
      Alert.alert(
        'Invalid route',
        'Pickup and drop locations must be different.',
      );
      return;
    }

    // Expected format: YYYY-MM-DD HH:mm (device local time).
    const dateMatch = departure.trim().match(
      /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/,
    );

    if (!dateMatch) {
      Alert.alert(
        'Invalid departure time',
        'Use this format: YYYY-MM-DD HH:mm\nExample: 2026-12-15 09:30',
      );
      return;
    }

    const [, yearText, monthText, dayText, hourText, minuteText] =
      dateMatch;

    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const hour = Number(hourText);
    const minute = Number(minuteText);

    const departureDate = new Date(
      year,
      month - 1,
      day,
      hour,
      minute,
      0,
      0,
    );

    const dateIsValid =
      departureDate.getFullYear() === year &&
      departureDate.getMonth() === month - 1 &&
      departureDate.getDate() === day &&
      departureDate.getHours() === hour &&
      departureDate.getMinutes() === minute;

    if (!dateIsValid || departureDate.getTime() <= Date.now()) {
      Alert.alert(
        'Invalid departure time',
        'Enter a valid date and time in the future.',
      );
      return;
    }

    const seatCount = Number(seats);
    const ridePrice = Number(price);

    if (
      !Number.isInteger(seatCount) ||
      seatCount < 1 ||
      seatCount > 8
    ) {
      Alert.alert(
        'Invalid seats',
        'Enter a whole number between 1 and 8.',
      );
      return;
    }

    if (
      !Number.isInteger(ridePrice) ||
      ridePrice < 1
    ) {
      Alert.alert(
        'Invalid price',
        'Enter a whole-number fare of at least ₹1.',
      );
      return;
    }

    setPublishing(true);

    try {
      const response = await createRide({
        driverId: user.id,
        pickup: pickup.trim(),
        drop: drop.trim(),
        departureTime: departureDate.toISOString(),
        farePerSeat: ridePrice,
        totalSeats: seatCount,
      });

      Alert.alert(
        'Ride published',
        response.message || 'Your ride is now visible to passengers.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('DriverTabs', { screen: 'MyRides' }),
          },
        ],
      );
    } catch (err) {
      Alert.alert(
        'Could not publish ride',
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <DriverPage>
      <Text style={styles.title}>Offer a Ride</Text>

      <Text style={styles.subtitle}>
        One end of the ride must be Women’s Christian College.
      </Text>

      <DriverField
        label="Pickup location"
        value={pickup}
        onChangeText={setPickup}
        placeholder="Enter pickup point"
      />

      <DriverField
        label="Drop location"
        value={drop}
        onChangeText={setDrop}
        placeholder="Enter destination"
      />

      <DriverField
        label="Departure date and time"
        value={departure}
        onChangeText={setDeparture}
        placeholder="2026-12-15 09:30"
      />

      <Text style={styles.helper}>
        Use YYYY-MM-DD HH:mm in your device's local time.
      </Text>

      <DriverField
        label="Available seats"
        value={seats}
        onChangeText={setSeats}
        placeholder="1 to 8"
        keyboardType="numeric"
      />

      <DriverField
        label="Fare for one seat over the whole route (₹)"
        value={price}
        onChangeText={setPrice}
        placeholder="Enter whole-number amount"
        keyboardType="numeric"
      />

      {!canPublishRides && (
        <Text style={styles.warning}>
          Publishing is unavailable because your licence and vehicle
          have not both been approved.
        </Text>
      )}

      <Text style={styles.demoNotice}>
        Demo only: this screen does not verify driver documents,
        vehicle approval, or real-world travel arrangements.
      </Text>

      <DriverButton
        label={publishing ? 'Publishing...' : 'Publish Ride'}
        onPress={handlePublish}
        disabled={!canPublishRides || publishing}
      />

      <DriverButton
        label="Back to Dashboard"
        onPress={() => navigation.goBack()}
        disabled={publishing}
      />
    </DriverPage>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
  },
  subtitle: {
    color: colors.secondaryText,
    marginTop: 8,
    marginBottom: 24,
  },
  helper: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: -8,
    marginBottom: 14,
  },
  warning: {
    color: colors.primaryDark,
    backgroundColor: colors.primaryLight,
    padding: 13,
    borderRadius: 10,
    lineHeight: 20,
    marginTop: 5,
  },
  demoNotice: {
    color: colors.warning,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
    marginBottom: 14,
  },
});

export default OfferRideScreen;
