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

const DemoMapPreview = ({
  routePoints,
  routeTitle = 'Chennai road-route preview',
  routeSubtitle = 'Fixed public landmarks · WCC Campus route',
  startLabel = 'Demo route origin',
  endLabel = 'Demo route destination',
}: Props) => {
  const pointsJson = JSON.stringify(routePoints && routePoints.length > 1
    ? routePoints.map(point => [point.lat, point.lng])
    : [[13.0691, 80.2487], [13.0695, 80.2500], [13.0700, 80.2517], [13.0705, 80.2535], [13.0709, 80.2552], [13.0694, 80.2570]]);
  const isRoadRoute = Boolean(routePoints && routePoints.length > 1);
  const startLabelJson = JSON.stringify(startLabel);
  const endLabelJson = JSON.stringify(endLabel);
  const mapHtml = `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#map{height:100%;width:100%;margin:0;padding:0}.leaflet-control-attribution{font-size:9px}</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const points=${pointsJson};
const startLabel=${startLabelJson};
const endLabel=${endLabelJson};
const map=L.map('map',{zoomControl:false,scrollWheelZoom:false});
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const route=L.polyline(points,{color:'#E91E63',weight:5,opacity:0.92}).addTo(map);
L.circleMarker(points[0],{radius:8,color:'#fff',weight:3,fillColor:'#C2185B',fillOpacity:1}).addTo(map).bindPopup(startLabel);
L.circleMarker(points[points.length-1],{radius:8,color:'#fff',weight:3,fillColor:'#3949AB',fillOpacity:1}).addTo(map).bindPopup(endLabel);
map.fitBounds(route.getBounds(),{padding:[24,24]});
L.control.zoom({position:'bottomright'}).addTo(map);
</script>
</body>
</html>`;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{routeTitle}</Text>
      <Text style={styles.subtitle}>{routeSubtitle}</Text>
      <View style={styles.mapFrame}>
        <WebView
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          javaScriptEnabled
          domStorageEnabled
          geolocationEnabled={false}
          scrollEnabled={false}
          setSupportMultipleWindows={false}
          style={styles.webview}
        />
      </View>
      <Text style={styles.notice}>
        Demo mode: no live GPS, background location tracking, live location sharing, driver matching, booking, or passenger-routing operations. {isRoadRoute ? 'The highlighted road geometry and estimates come from Google Routes API for fixed public landmarks.' : 'This fallback line is illustrative only; configure the backend routing key to load road-accurate geometry.'} Map tiles are OpenStreetMap, not Google Maps or live navigation.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 14, marginHorizontal: 20, marginTop: 14 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, fontSize: 12, marginTop: 5, marginBottom: 10 },
  mapFrame: { height: 230, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.inputBackground },
  webview: { flex: 1, backgroundColor: colors.inputBackground },
  notice: { color: colors.secondaryText, fontSize: 11, lineHeight: 16, marginTop: 10 },
});

export default DemoMapPreview;
