import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { mockRides } from '../mockRides';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RideDetails'
>;

const RideDetailsScreen = ({ navigation, route }: Props) => {
  const ride = mockRides.find(
    item => item.id === route.params.rideId,
  );

  if (!ride) {
    return (
      <View style={styles.container}>
        <Text>Ride not found.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back to rides</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Ride Details</Text>
        <Text style={styles.subheading}>
          Review the ride before continuing.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Driver information</Text>

        <View style={styles.driverRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {ride.driver.charAt(0)}
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.driverName}>{ride.driver}</Text>
            <Text style={styles.muted}>★ {ride.rating} rating</Text>
          </View>

          <Text style={styles.verified}>
            {ride.verified ? '✓ Verified*' : 'Pending'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Journey details</Text>

        <Text style={styles.detailLabel}>PICKUP</Text>
        <Text style={styles.detailValue}>● {ride.pickup}</Text>

        <Text style={styles.detailLabel}>DROP</Text>
        <Text style={styles.detailValue}>● {ride.drop}</Text>

        <Text style={styles.detailLabel}>DEPARTURE</Text>
        <Text style={styles.detailValue}>{ride.departure}</Text>

        <Text style={styles.detailLabel}>EXPECTED ARRIVAL</Text>
        <Text style={styles.detailValue}>{ride.arrival}</Text>

        <Text style={styles.sectionTitle}>Vehicle details</Text>
        <Text style={styles.detailValue}>🛵 {ride.vehicle}</Text>
        <Text style={styles.muted}>
          {ride.vehicleNumber} (sample number)
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Price per seat</Text>
          <Text style={styles.price}>₹{ride.price}</Text>
        </View>

        <Text style={styles.disclaimer}>
          *All ride and verification details on this screen are
          demonstration data. Real verification must be checked
          from the backend.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.navigate('BookingConfirmation', {
            rideId: ride.id,
          })
        }
      >
        <Text style={styles.buttonText}>Continue to Booking →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 20,
  },
  back: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 18,
  },
  heading: {
    fontSize: 25,
    color: colors.text,
    fontWeight: '800',
  },
  subheading: {
    color: colors.secondaryText,
    marginTop: 5,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 15,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    color: colors.primaryDark,
    fontWeight: '800',
  },
  driverName: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
  muted: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
  },
  verified: {
    color: colors.success,
    fontWeight: '700',
    fontSize: 11,
  },
  detailLabel: {
    color: colors.secondaryText,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 13,
  },
  detailValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
  },
  priceRow: {
    borderTopWidth: 1,
    borderColor: colors.border,
    marginTop: 20,
    paddingTop: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceLabel: {
    color: colors.text,
    fontWeight: '700',
  },
  price: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '900',
  },
  disclaimer: {
    color: colors.secondaryText,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 18,
  },
  button: {
    margin: 20,
    backgroundColor: colors.primary,
    borderRadius: 13,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 15,
  },
});

export default RideDetailsScreen;