import React, { useEffect, useState } from 'react';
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
import { fetchRoadBasedDemoMatches, type RoadBasedDemoMatch } from '../../../services/api/demoRoadMatchApi';
import { fetchDemoRoadRoutes, formatDistance, formatDuration, type DemoRoadRoute } from '../../../services/api/demoRoutingApi';

type Props = NativeStackScreenProps<RootStackParamList, 'RideResults'>;

const formatDeparture = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString();
};

const RideResultsScreen = ({ navigation, route }: Props) => {
  const { pickup, drop, departureTime = '09:00' } = route.params;
  const [matches, setMatches] = useState<RoadBasedDemoMatch[]>([]);
  const [matchLoading, setMatchLoading] = useState(true);
  const [matchError, setMatchError] = useState('');
  const [roadRoutes, setRoadRoutes] = useState<DemoRoadRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState('1');
  const [routeLoading, setRouteLoading] = useState(true);
  const [routeError, setRouteError] = useState('');

  useEffect(() => {
    let active = true;
    setMatchLoading(true);
    setMatchError('');
    fetchRoadBasedDemoMatches(pickup, drop, departureTime)
      .then(result => { if (active) setMatches(result.matches); })
      .catch(error => { if (active) { setMatches([]); setMatchError(error instanceof Error ? error.message : 'Road-based matching unavailable.'); } })
      .finally(() => { if (active) setMatchLoading(false); });
    return () => { active = false; };
  }, [pickup, drop, departureTime]);

  useEffect(() => {
    let active = true;
    setRouteLoading(true);
    setRouteError('');
    fetchDemoRoadRoutes(pickup, drop)
      .then(result => {
        if (!active) return;
        setRoadRoutes(result.routes);
        setSelectedRouteId(result.routes[0]?.id ?? '1');
      })
      .catch(error => {
        if (!active) return;
        setRoadRoutes([]);
        setRouteError(error instanceof Error ? error.message : 'Road route preview unavailable.');
      })
      .finally(() => {
        if (active) setRouteLoading(false);
      });
    return () => { active = false; };
  }, [pickup, drop]);

  const selectedRoute = roadRoutes.find(item => item.id === selectedRouteId) ?? roadRoutes[0];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Matching Demo Offers</Text>
        <Text style={styles.subheading}>
          Ranked using Chennai road geometry and detour estimates
        </Text>
      </View>

      <View style={styles.routeCard}>
        <Text style={styles.routeLabel}>REQUESTED SAMPLE ROUTE</Text>
        <Text style={styles.routeText}>● {pickup}</Text>
        <Text style={styles.routeText}>● {drop}</Text>
        <Text style={styles.routeText}>◷ Requested sample time: {departureTime}</Text>
      </View>

      <View style={styles.roadRouteCard}>
        <Text style={styles.roadRouteTitle}>Chennai road-network route</Text>
        {routeLoading ? (
          <Text style={styles.roadRouteText}>Calculating road route and alternatives…</Text>
        ) : selectedRoute ? (
          <>
            <View style={styles.roadMetricRow}>
              <View style={styles.roadMetric}>
                <Text style={styles.roadMetricValue}>{formatDistance(selectedRoute.distanceMeters)}</Text>
                <Text style={styles.roadMetricLabel}>Road distance</Text>
              </View>
              <View style={styles.roadMetric}>
                <Text style={styles.roadMetricValue}>{formatDuration(selectedRoute.trafficDurationSeconds)}</Text>
                <Text style={styles.roadMetricLabel}>Traffic-aware ETA (now)</Text>
              </View>
              <View style={styles.roadMetric}>
                <Text style={styles.roadMetricValue}>{formatDuration(selectedRoute.normalDurationSeconds)}</Text>
                <Text style={styles.roadMetricLabel}>Normal ETA</Text>
              </View>
            </View>
            <Text style={styles.roadRouteText}>Choose a route preview:</Text>
            <View style={styles.alternativeRow}>
              {roadRoutes.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.alternativeButton, selectedRoute.id === item.id && styles.alternativeButtonSelected]}
                  onPress={() => setSelectedRouteId(item.id)}
                >
                  <Text style={[styles.alternativeText, selectedRoute.id === item.id && styles.alternativeTextSelected]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <Text style={styles.routeError}>{routeError || 'Road route preview is unavailable.'}</Text>
        )}
        <Text style={styles.roadRouteFootnote}>
          Road estimates are for these fixed public landmarks only. They are not used to dispatch, contact, or match real people.
        </Text>
      </View>

      <DemoMapPreview
        routePoints={selectedRoute?.points}
        routeTitle={selectedRoute ? 'Selected Chennai road route' : 'Illustrative route preview'}
        routeSubtitle={selectedRoute ? pickup + ' → ' + drop + ' · ' + selectedRoute.label : 'WCC Campus sample area'}
        startLabel={pickup}
        endLabel={drop}
      />

      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.explainer}>
          <Text style={styles.explainerTitle}>About road routing</Text>
          <Text style={styles.explainerText}>
            Both the requested journey and fictional sample offers are evaluated with Google Routes API road geometry. Matching uses direction-aware road-corridor overlap, ordered pickup/drop waypoints, added road distance, and sample departure-time compatibility. If road routing is unavailable, the app shows an error instead of reverting to straight-line scores.
          </Text>
        </View>
        <View style={styles.explainer}>
          <Text style={styles.explainerTitle}>How matching works</Text>
          <Text style={styles.explainerText}>
            The road-matching score weights road-path overlap (40%), pickup/drop access distance (15%), added route distance (30%), and sample departure-time compatibility (15%). Candidates must also meet direction, overlap, access-distance, detour, and time-window thresholds. These are engineering demo weights, not validated real-world service guarantees.
          </Text>
        </View>

        {matchLoading ? (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Calculating road-based matches…</Text><Text style={styles.emptyText}>Comparing fixed sample routes using road geometry.</Text></View>
        ) : matchError ? (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Road matching unavailable</Text><Text style={styles.emptyText}>{matchError}</Text></View>
        ) : matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No exact sample match</Text>
            <Text style={styles.emptyText}>
              No fictional offer has both of these exact endpoints.
              Try one of the sample destinations shown in the demo data.
            </Text>
          </View>
        ) : (
          matches.map(({ ride, score, reason, metrics }) => (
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
              <View style={styles.metricsCard}>
                <Text style={styles.metric}>Road corridor overlap: {metrics.routeOverlapPercent}%</Text>
                <Text style={styles.metric}>Pickup / drop access: {metrics.pickupDistanceKm} / {metrics.dropDistanceKm} km</Text>
                <Text style={styles.metric}>Original / detour route: {metrics.baselineDistanceKm} / {metrics.detourDistanceKm} km</Text>
                <Text style={styles.metric}>Added road distance: {metrics.estimatedDetourPercent}%</Text>
                <Text style={styles.metric}>Original / detour ETA: {metrics.baselineDurationMinutes ?? 'N/A'} / {metrics.detourDurationMinutes ?? 'N/A'} min</Text>
                <Text style={styles.metric}>Departure difference: {metrics.departureDifferenceMinutes} min</Text>
              </View>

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
  roadRouteCard: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 15,
  },
  roadRouteTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 9 },
  roadRouteText: { color: colors.secondaryText, fontSize: 12, lineHeight: 18 },
  roadRouteFootnote: { color: colors.secondaryText, fontSize: 10, lineHeight: 15, marginTop: 10 },
  routeError: { color: colors.warning, fontSize: 12, lineHeight: 18 },
  roadMetricRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 9 },
  roadMetric: { flex: 1, paddingRight: 4 },
  roadMetricValue: { color: colors.primaryDark, fontSize: 15, fontWeight: '800' },
  roadMetricLabel: { color: colors.secondaryText, fontSize: 9, marginTop: 3 },
  alternativeRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  alternativeButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7, marginRight: 7, marginBottom: 5 },
  alternativeButtonSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  alternativeText: { color: colors.secondaryText, fontSize: 11, fontWeight: '700' },
  alternativeTextSelected: { color: colors.primaryDark },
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
  metricsCard: { backgroundColor: '#F7F4FA', borderRadius: 10, padding: 11, marginTop: 10 },
  metric: { color: colors.secondaryText, fontSize: 11, marginVertical: 3 },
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
