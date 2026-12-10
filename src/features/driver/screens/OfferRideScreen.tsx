import React, { useState } from 'react';
import { Alert, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverField,
} from '../components/DriverUI';
import { canPublishRides } from '../driverStatus';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'OfferRide'>;

const OfferRideScreen = ({ navigation }: Props) => {
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [departure, setDeparture] = useState('');
  const [seats, setSeats] = useState('');
  const [price, setPrice] = useState('');

  const handlePublish = () => {
    // This frontend check is only for the demo.
    // The backend must independently enforce approval and seat limits.
    if (!canPublishRides) {
      Alert.alert(
        'Verification required',
        'Both your licence and vehicle must be approved before publishing.',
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
      Alert.alert('Missing details', 'Please complete all ride details.');
      return;
    }

    const seatCount = Number(seats);
    const ridePrice = Number(price);

    if (!Number.isInteger(seatCount) || seatCount < 1) {
      Alert.alert('Invalid seats', 'Enter a valid positive seat count.');
      return;
    }

    if (!Number.isFinite(ridePrice) || ridePrice < 0) {
      Alert.alert('Invalid price', 'Enter a valid ride price.');
      return;
    }

    Alert.alert(
      'Demo only',
      'Ride publishing will be connected to the backend in a later stage.',
    );
  };

  return (
    <DriverPage>
      <Text style={styles.title}>Offer a Ride</Text>
      <Text style={styles.subtitle}>
        Enter the details of the ride you want to offer.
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
        label="Departure time"
        value={departure}
        onChangeText={setDeparture}
        placeholder="Example: 09:30 AM"
      />

      <DriverField
        label="Available seats"
        value={seats}
        onChangeText={setSeats}
        placeholder="Enter number of seats"
        keyboardType="numeric"
      />

      <DriverField
        label="Price per passenger (₹)"
        value={price}
        onChangeText={setPrice}
        placeholder="Enter amount"
        keyboardType="numeric"
      />

      {!canPublishRides && (
        <Text style={styles.warning}>
          Publishing is unavailable because your licence and vehicle have
          not both been approved.
        </Text>
      )}

      <DriverButton
        label="Publish Ride"
        onPress={handlePublish}
        disabled={!canPublishRides}
      />

      <DriverButton
        label="Back to Dashboard"
        onPress={() => navigation.goBack()}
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
  warning: {
    color: colors.primaryDark,
    backgroundColor: colors.primaryLight,
    padding: 13,
    borderRadius: 10,
    lineHeight: 20,
    marginTop: 5,
  },
});

export default OfferRideScreen;