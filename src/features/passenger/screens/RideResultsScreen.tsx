import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import colors from '../../../theme/colors';
import RouteMapPreview from '../components/DemoMapPreview';
import { fetchRoadRoutes, formatDistance, formatDuration, type RoadRoute } from '../../../services/api/demoRoutingApi';
import {
  searchMatchingRides,
  type MatchingRide,
} from '../../../services/api/rideApi';
type Props = NativeStackScreenProps<RootStackParamList, 'RideResults'>;

const RideResultsScreen = ({ navigation, route }: Props) => {
  const { pickup, drop } = route.params;
  const [routes, setRoutes] = useState<RoadRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState('1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
const [matchingRides, setMatchingRides] = useState<MatchingRide[]>([]);
const [matchingLoading, setMatchingLoading] = useState(true);
const [matchingError, setMatchingError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchRoadRoutes(pickup, drop)
      .then(result => {
        if (!active) return;
        setRoutes(result.routes);
        setSelectedRouteId(result.routes[0]?.id ?? '1');
      })
      .catch(reason => {
        if (!active) return;
        setRoutes([]);
        setError(reason instanceof Error ? reason.message : 'Could not calculate this road route.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pickup, drop]);
useEffect(() => {
  let active = true;

  setMatchingLoading(true);
  setMatchingError('');
  setMatchingRides([]);

  searchMatchingRides(pickup, drop)
    .then(result => {
      if (!active) return;
      setMatchingRides(result.matches);
    })
    .catch(reason => {
      if (!active) return;
      setMatchingRides([]);
      setMatchingError(
        reason instanceof Error
          ? reason.message
          : 'Could not search for matching drivers.',
      );
    })
    .finally(() => {
      if (active) setMatchingLoading(false);
    });

  return () => {
    active = false;
  };
}, [pickup, drop]);
  const selectedRoute = routes.find(item => item.id === selectedRouteId) ?? routes[0];
  const openNavigation = async () => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(drop)}&travelmode=driving`;
    try { await Linking.openURL(url); }
    catch { setError('Could not open Google Maps on this device.'); }
  };

return (
    <View style={styles.container}>
      <ScrollView
        style={styles.screenScroll}
        contentContainerStyle={styles.screenContent}
        showsVerticalScrollIndicator={true}
      >
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.back}>← Back</Text></TouchableOpacity>
        <Text style={styles.heading}>Road Directions</Text>
        <Text style={styles.subheading}>Real address-based routes for an individual journey</Text>
      </View>

      <View style={styles.routeCard}>
        <Text style={styles.routeLabel}>YOUR ROUTE</Text>
        <Text style={styles.routeText}>● {pickup}</Text>
        <Text style={styles.routeText}>● {drop}</Text>
      </View>
<View style={styles.matchingCard}>
  <Text style={styles.matchingTitle}>Drivers travelling your route</Text>

  {matchingLoading ? (
    <Text style={styles.bodyText}>Searching for matching drivers...</Text>
  ) : matchingError ? (
    <Text style={styles.error}>{matchingError}</Text>
  ) : matchingRides.length === 0 ? (
    <Text style={styles.bodyText}>
      No matching drivers found for this route yet.
    </Text>
  ) : (
    matchingRides.map(ride => (
      <View key={ride.id} style={styles.matchItem}>
        <Text style={styles.driverName}>
          {ride.driver.displayName}
        </Text>

        <Text style={styles.bodyText}>
          {ride.pickup} → {ride.drop}
        </Text>

        <Text style={styles.bodyText}>
          Departure: {new Date(ride.departureTime).toLocaleString()}
        </Text>

        <Text style={styles.bodyText}>
          Available seats: {ride.availableSeats}
        </Text>

        <Text style={styles.fareText}>
          Driver's listed fare: ₹{ride.farePerSeat} per seat
        </Text>

        <Text style={styles.matchScore}>
          Route match: {Math.round(ride.match.score)}%
        </Text>
<TouchableOpacity
  style={styles.primaryButton}
  onPress={() => navigation.navigate('RideDetails', { ride })}
>
  <Text style={styles.primaryButtonText}>
    View Ride Details
  </Text>
</TouchableOpacity>
      </View>
    ))
  )}
</View>
      <View style={styles.roadRouteCard}>
        <Text style={styles.roadRouteTitle}>Google road route results</Text>
        {loading ? <Text style={styles.bodyText}>Resolving addresses and calculating road routes…</Text> :
          selectedRoute ? <>
            <View style={styles.metricRow}>
              <View style={styles.metric}><Text style={styles.metricValue}>{formatDistance(selectedRoute.distanceMeters)}</Text><Text style={styles.metricLabel}>Road distance</Text></View>
              <View style={styles.metric}><Text style={styles.metricValue}>{formatDuration(selectedRoute.estimatedDurationSeconds)}</Text><Text style={styles.metricLabel}>Estimated road ETA</Text></View>
              <View style={styles.metric}><Text style={styles.metricValue}>{formatDuration(selectedRoute.normalDurationSeconds)}</Text><Text style={styles.metricLabel}>Typical ETA</Text></View>
            </View>
            <Text style={styles.bodyText}>Available route alternatives:</Text>
            <View style={styles.alternatives}>
              {routes.map(item => <TouchableOpacity key={item.id}
                style={[styles.altButton, selectedRoute.id === item.id && styles.altSelected]}
                onPress={() => setSelectedRouteId(item.id)}>
                <Text style={[styles.altText, selectedRoute.id === item.id && styles.altTextSelected]}>{item.label}</Text>
              </TouchableOpacity>)}
            </View>
          </> : <Text style={styles.error}>{error || 'No drivable route was returned.'}</Text>}
        {!!selectedRoute && <TouchableOpacity style={styles.primaryButton} onPress={openNavigation}>
          <Text style={styles.primaryButtonText}>Open directions in Google Maps ↗</Text>
        </TouchableOpacity>}
      </View>

      <RouteMapPreview routePoints={selectedRoute?.points} routeTitle="Verified road geometry"
        routeSubtitle={selectedRoute ? `${pickup} → ${drop} · ${selectedRoute.label}` : 'Map appears after the routing provider returns a real route'}
        startLabel={pickup} endLabel={drop} />

      <View style={styles.footer}>
        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Location accuracy</Text>
          <Text style={styles.bodyText}>The backend sends your entered destination and the fixed Women’s Christian College address to Google Routes API for address resolution and road routing. If the address cannot be resolved, no route line or estimate is fabricated. Confirm the pin and final directions in Google Maps before travelling.</Text>
        </View>
        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Scope</Text>
          <Text style={styles.bodyText}>This feature plans a route for one person. It does not search for drivers, match passengers, arrange pickups, dispatch vehicles, or share anyone’s live location.</Text>
        </View>
      </View>
 </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 20, paddingTop: 18 },
  back: { color: colors.primary, fontSize: 15, fontWeight: '700', marginBottom: 16 },
  heading: { fontSize: 25, fontWeight: '800', color: colors.text },
  subheading: { color: colors.secondaryText, marginTop: 5, fontSize: 12 },
  routeCard: { marginHorizontal: 20, padding: 15, backgroundColor: colors.white, borderRadius: 15 },
  routeLabel: { fontSize: 10, fontWeight: '800', color: colors.primary, marginBottom: 8 },
  routeText: { color: colors.text, fontSize: 12, marginVertical: 4 },
  roadRouteCard: { marginHorizontal: 20, marginTop: 12, padding: 15, backgroundColor: colors.white, borderRadius: 15 },
  roadRouteTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 9 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  metric: { flex: 1, paddingRight: 4 },
  metricValue: { color: colors.primaryDark, fontSize: 14, fontWeight: '800' },
  metricLabel: { color: colors.secondaryText, fontSize: 9, marginTop: 3 },
  bodyText: { color: colors.secondaryText, fontSize: 12, lineHeight: 18 },
  alternatives: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  altButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, marginRight: 7, marginBottom: 5 },
  matchingCard: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 15,
  },
  matchingTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  matchItem: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  driverName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 5,
  },
  fareText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 5,
  },
screenScroll: {
  flex: 1,
},
screenContent: {
  paddingBottom: 30,
},
  matchScore: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 5,
  },
  altSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  altText: { color: colors.secondaryText, fontSize: 11, fontWeight: '700' },
  altTextSelected: { color: colors.primaryDark },
  primaryButton: { backgroundColor: colors.primary, padding: 13, borderRadius: 11, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  error: { color: colors.warning, fontSize: 12, lineHeight: 18 },
  footer: { padding: 20, paddingTop: 14, paddingBottom: 30 },
  noteCard: { backgroundColor: colors.white, borderRadius: 14, padding: 15, marginBottom: 12 },
  noteTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginBottom: 7 },
});

export default RideResultsScreen;
