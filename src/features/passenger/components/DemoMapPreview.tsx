import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import colors from '../../../theme/colors';
import type { RoadRoutePoint } from '../../../services/api/demoRoutingApi';

type Props = {
  routePoints?: RoadRoutePoint[];
  routeTitle?: string;
  routeSubtitle?: string;
  startLabel?: string;
  endLabel?: string;
};

const RouteMapPreview = ({ routePoints, routeTitle = 'Road route map', routeSubtitle, startLabel = 'Pickup', endLabel = 'Destination' }: Props) => {
  const hasRealRoute = Boolean(routePoints && routePoints.length > 1);
  if (!hasRealRoute) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{routeTitle}</Text>
        <Text style={styles.subtitle}>{routeSubtitle || 'A map will appear after Google Routes API returns verified road geometry.'}</Text>
        <View style={styles.emptyMap}><Text style={styles.emptyText}>No route geometry loaded. No placeholder route is displayed.</Text></View>
      </View>
    );
  }

  const pointsJson = JSON.stringify(routePoints!.map(point => [point.lat, point.lng]));
  const startLabelJson = JSON.stringify(startLabel);
  const endLabelJson = JSON.stringify(endLabel);
  const mapHtml = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#map{height:100%;width:100%;margin:0;padding:0}.leaflet-control-attribution{font-size:9px}</style>
</head><body><div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const points=${pointsJson},startLabel=${startLabelJson},endLabel=${endLabelJson};
const map=L.map('map',{zoomControl:false,scrollWheelZoom:false});
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const route=L.polyline(points,{color:'#E91E63',weight:5,opacity:0.92}).addTo(map);
L.circleMarker(points[0],{radius:8,color:'#fff',weight:3,fillColor:'#C2185B',fillOpacity:1}).addTo(map).bindPopup(startLabel);
L.circleMarker(points[points.length-1],{radius:8,color:'#fff',weight:3,fillColor:'#3949AB',fillOpacity:1}).addTo(map).bindPopup(endLabel);
map.fitBounds(route.getBounds(),{padding:[24,24]});
L.control.zoom({position:'bottomright'}).addTo(map);
</script></body></html>`;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{routeTitle}</Text>
      <Text style={styles.subtitle}>{routeSubtitle}</Text>
      <View style={styles.mapFrame}>
        <WebView originWhitelist={['*']} source={{ html: mapHtml }} javaScriptEnabled domStorageEnabled
          geolocationEnabled={false} scrollEnabled={false} setSupportMultipleWindows={false} style={styles.webview} />
      </View>
      <Text style={styles.notice}>Road geometry is returned by Google Routes API. Map tiles © OpenStreetMap contributors. This is route preview, not turn-by-turn navigation.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 14, marginHorizontal: 20, marginTop: 14 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, fontSize: 12, marginTop: 5, marginBottom: 10 },
  mapFrame: { height: 230, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.inputBackground },
  webview: { flex: 1, backgroundColor: colors.inputBackground },
  emptyMap: { minHeight: 110, borderRadius: 12, backgroundColor: colors.inputBackground, alignItems: 'center', justifyContent: 'center', padding: 18 },
  emptyText: { color: colors.secondaryText, textAlign: 'center', fontSize: 12, lineHeight: 18 },
  notice: { color: colors.secondaryText, fontSize: 11, lineHeight: 16, marginTop: 10 },
});

export default RouteMapPreview;
