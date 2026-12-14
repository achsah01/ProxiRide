import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import colors from '../../../theme/colors';

const DEMO_MAP_HTML = `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#map{height:100%;width:100%;margin:0;padding:0} .leaflet-control-attribution{font-size:9px}</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const map=L.map('map',{zoomControl:false,scrollWheelZoom:false}).setView([13.0700,80.2528],15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const wcc=[13.0691,80.2487], museum=[13.0711,80.2569];
const route=[wcc,[13.0695,80.2500],[13.0700,80.2517],[13.0705,80.2535],[13.0709,80.2552],museum];
L.polyline(route,{color:'#E91E63',weight:5,opacity:0.9,dashArray:'8 7'}).addTo(map);
L.circleMarker(wcc,{radius:8,color:'#fff',weight:3,fillColor:'#C2185B',fillOpacity:1}).addTo(map).bindPopup('WCC Campus · sample point');
L.circleMarker(museum,{radius:8,color:'#fff',weight:3,fillColor:'#3949AB',fillOpacity:1}).addTo(map).bindPopup('Government Museum · sample point');
L.control.zoom({position:'bottomright'}).addTo(map);
</script>
</body>
</html>`;

const DemoMapPreview = () => (
  <View style={styles.card}>
    <Text style={styles.title}>Sample campus-area route</Text>
    <Text style={styles.subtitle}>WCC Campus → Government Museum, Egmore</Text>
    <View style={styles.mapFrame}>
      <WebView
        originWhitelist={['*']}
        source={{ html: DEMO_MAP_HTML }}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled={false}
        scrollEnabled={false}
        setSupportMultipleWindows={false}
        style={styles.webview}
      />
    </View>
    <Text style={styles.notice}>
      Demo mode: ProxiRide does not use live GPS, background location tracking, live location sharing, or real passenger-routing operations. Map points and routes are illustrative samples only. This preview currently uses OpenStreetMap; it is not Google Maps, live navigation, or a road-accurate route.
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 14, marginHorizontal: 20, marginTop: 14 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, fontSize: 12, marginTop: 5, marginBottom: 10 },
  mapFrame: { height: 230, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.inputBackground },
  webview: { flex: 1, backgroundColor: colors.inputBackground },
  notice: { color: colors.secondaryText, fontSize: 11, lineHeight: 16, marginTop: 10 },
});

export default DemoMapPreview;
