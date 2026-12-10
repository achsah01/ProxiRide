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
  'RideResults'
>;

const RideResultsScreen = ({ navigation, route }: Props) => {
  const { pickup, drop } = route.params;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Available Rides</Text>
        <Text style={styles.subheading}>
          Sample rides matching your search
        </Text>
      </View>

      <View style={styles.routeCard}>
        <Text style={styles.routeLabel}>YOUR ROUTE</Text>
        <Text style={styles.routeText}>● {pickup}</Text>
        <Text style={styles.routeText}>● {drop}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {mockRides.map(ride => (
          <View key={ride.id} style={styles.rideCard}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.driver}>{ride.driver}</Text>
                <Text style={styles.rating}>
                  ★ {ride.rating} · Sample driver
                </Text>
              </View>

              <View style={styles.priceBox}>
                <Text style={styles.price}>₹{ride.price}</Text>
                <Text style={styles.perPerson}>per seat</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.info}>🛵 {ride.vehicle}</Text>
            <Text style={styles.info}>
              🕒 {ride.departure} – {ride.arrival}
            </Text>
            <Text style={styles.info}>
              📍 {ride.pickup} to {ride.drop}
            </Text>
            <Text style={styles.seats}>
              {ride.seats} sample seat(s) shown
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                navigation.navigate('RideDetails', {
                  rideId: ride.id,
                })
              }
            >
              <Text style={styles.buttonText}>View Ride Details →</Text>
            </TouchableOpacity>
          </View>
        ))}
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
});

export default RideResultsScreen;