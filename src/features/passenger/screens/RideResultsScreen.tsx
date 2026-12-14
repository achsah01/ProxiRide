import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import colors from '../../../theme/colors';
import DemoMapPreview from '../components/DemoMapPreview';
import { findDemoRideMatches } from '../utils/demoRideMatcher';

type Props = NativeStackScreenProps<RootStackParamList, 'RideResults'>;

const formatDeparture = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString();
};

const RideResultsScreen = ({ navigation, route }: Props) => {
  const { pickup, drop } = route.params;
  const matches = findDemoRideMatches(pickup, drop);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Matching Demo Offers</Text>
        <Text style={styles.subheading}>
          Ranked using exact pickup and drop endpoint matches
        </Text>
      </View>

      <View style={styles.routeCard}>
        <Text style={styles.routeLabel}>REQUESTED SAMPLE ROUTE</Text>
        <Text style={styles.routeText}>● {pickup}</Text>
        <Text style={styles.routeText}>● {drop}</Text>
      </View>

      <DemoMapPreview />

      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.explainer}>
          <Text style={styles.explainerTitle}>How matching works</Text>
          <Text style={styles.explainerText}>
            The demo compares the requested pickup and drop with fixed
            sample offers. Each exact endpoint match contributes 50 points.
            Only offers matching both endpoints are shown. This is not
            geographic route optimization or a real ride recommendation.
          </Text>
        </View>

        {matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No exact sample match</Text>
            <Text style={styles.emptyText}>
              No fictional offer has both of these exact endpoints.
              Try one of the sample destinations shown in the demo data.
            </Text>
          </View>
        ) : (
          matches.map(({ ride, score, reason }) => (
            <View key={ride.id} style={styles.rideCard}>
              <View style={styles.topRow}>
                <View style={styles.driverBox}>
                  <Text style={styles.driver}>{ride.driverName}</Text>
                  <Text style={styles.rating}>Fictional sample offer</Text>
                </View>
                <View style={styles.scorePill}>
                  <Text style={styles.score}>{score}% match</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.info}>Pickup: {ride.pickup}</Text>
              <Text style={styles.info}>Drop: {ride.drop}</Text>
              <Text style={styles.info}>
                Sample departure: {formatDeparture(ride.departureTime)}
              </Text>
              <Text style={styles.info}>
                Sample seats shown: {ride.availableSeats}
              </Text>
              <Text style={styles.matchReason}>{reason}</Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() =>
                  navigation.navigate('RideDetails', { rideId: ride.id })
                }
              >
                <Text style={styles.buttonText}>View Sample Offer</Text>
              </TouchableOpacity>

              <Text style={styles.notice}>
                Fictional data only. No driver or vehicle is verified and
                no booking or journey can be made.
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 20, paddingTop: 18 },
  back: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 18,
  },
  heading: { fontSize: 25, fontWeight: '800', color: colors.text },
  subheading: { color: colors.secondaryText, marginTop: 5 },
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
  routeText: { color: colors.text, fontSize: 13, marginVertical: 4 },
  list: { padding: 20, paddingTop: 15, paddingBottom: 30 },
  explainer: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 15,
  },
  explainerTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  explainerText: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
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
  driverBox: { flex: 1, marginRight: 10 },
  driver: { fontSize: 17, fontWeight: '800', color: colors.text },
  rating: { fontSize: 12, color: colors.secondaryText, marginTop: 5 },
  scorePill: {
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  score: { color: colors.primaryDark, fontSize: 12, fontWeight: '800' },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 15,
  },
  info: { color: colors.text, fontSize: 13, marginBottom: 9 },
  matchReason: {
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
  buttonText: { color: colors.white, fontWeight: '800' },
  notice: { color: colors.warning, fontSize: 11, lineHeight: 17, marginTop: 10 },
  emptyCard: {
    backgroundColor: colors.white,
    padding: 22,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  emptyText: {
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});

export default RideResultsScreen;
