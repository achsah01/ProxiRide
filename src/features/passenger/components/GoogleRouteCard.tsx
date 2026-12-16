import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import colors from '../../../theme/colors';
import { formatRouteDistance, formatRouteDuration, getGoogleRoadRoutes, type GoogleRoadRoute } from '../../../services/api/googleRoutesApi';

type Props = { pickup: string; drop: string };
const GoogleRouteCard = ({ pickup, drop }: Props) => {
  const [routes, setRoutes] = useState<GoogleRoadRoute[]>([]);
  const [selectedId, setSelectedId] = useState('1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getGoogleRoadRoutes(pickup, drop).then(result => {
      if (!active) return;
      setRoutes(result.routes);
      setSelectedId(result.routes[0]?.id ?? '1');
    }).catch(reason => {
      if (!active) return;
      setRoutes([]);
      setError(reason instanceof Error ? reason.message : 'Could not calculate route.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pickup, drop]);

  const selected = routes.find(item => item.id === selectedId) ?? routes[0];
  const openGoogleMaps = async () => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(drop)}&travelmode=driving`;
    try { await Linking.openURL(url); }
    catch { setError('Could not open Google Maps on this device.'); }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Google Maps route estimate</Text>
      {loading ? <View style={styles.loading}><ActivityIndicator color={colors.primary}/><Text style={styles.note}>Calculating road distance and ETA…</Text></View> :
        selected ? <>
          <View style={styles.metrics}>
            <View style={styles.metric}><Text style={styles.value}>{formatRouteDistance(selected.distanceMeters)}</Text><Text style={styles.note}>Distance</Text></View>
            <View style={styles.metric}><Text style={styles.value}>{formatRouteDuration(selected.durationSeconds)}</Text><Text style={styles.note}>Estimated ETA</Text></View>
            <View style={styles.metric}><Text style={styles.value}>{formatRouteDuration(selected.normalDurationSeconds)}</Text><Text style={styles.note}>Typical ETA</Text></View>
          </View>
          <View style={styles.alternatives}>{routes.map(item => <TouchableOpacity key={item.id} onPress={() => setSelectedId(item.id)} style={[styles.alt, item.id === selected.id && styles.altSelected]}><Text style={[styles.altText, item.id === selected.id && styles.altTextSelected]}>{item.label}</Text></TouchableOpacity>)}</View>
          <TouchableOpacity style={styles.button} onPress={() => void openGoogleMaps()}><Text style={styles.buttonText}>Open route in Google Maps</Text></TouchableOpacity>
        </> : <Text style={styles.error}>{error || 'No road route found.'}</Text>}
      <Text style={styles.note}>Road estimate from Google Routes API. The final route and ETA may change. This preview does not track a vehicle or match passengers.</Text>
    </View>
  );
};
const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 16, marginHorizontal: 20, marginTop: 14 },
  heading: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 10 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  metrics: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  metric: { flex: 1 },
  value: { color: colors.primaryDark, fontSize: 14, fontWeight: '800' },
  note: { color: colors.secondaryText, fontSize: 10, lineHeight: 15, marginTop: 5 },
  alternatives: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  alt: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 7, marginRight: 7, marginBottom: 5 },
  altSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  altText: { color: colors.secondaryText, fontSize: 11 },
  altTextSelected: { color: colors.primaryDark, fontWeight: '800' },
  button: { backgroundColor: colors.primary, padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18 },
});
export default GoogleRouteCard;
