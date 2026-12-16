import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList, PassengerTabParamList } from '../../../navigation/types';
import colors from '../../../theme/colors';

type Props = CompositeScreenProps<BottomTabScreenProps<PassengerTabParamList, 'Search'>, NativeStackScreenProps<RootStackParamList>>;

const normalizeCampusLocation = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isWccCampus = (value: string) => {
  const normalized = normalizeCampusLocation(value);
  return (
    normalized === 'wcc campus' ||
    normalized.includes('womens christian college') ||
    normalized.includes('369x vcm')
  );
};

const WCC_ADDRESS = "Women's Christian College, 369X+VCM, 51, College Road, opposite Standard Chartered Bank, Subba Road Avenue, Nungambakkam, Chennai, Tamil Nadu 600006, India";

const PassengerHomeScreen = ({ navigation }: Props) => {
  const [pickup, setPickup] = useState(WCC_ADDRESS);
  const [drop, setDrop] = useState('');

  const handleSearch = () => {
    let selectedPickup = pickup.trim();
    let selectedDrop = drop.trim();

    if (!selectedPickup && !selectedDrop) {
      Alert.alert('Destination required', 'Enter a Chennai destination. WCC Campus is filled in by default.');
      return;
    }
    if (!selectedPickup) selectedPickup = WCC_ADDRESS;
    if (!selectedDrop) selectedDrop = WCC_ADDRESS;

    if (isWccCampus(selectedPickup) === isWccCampus(selectedDrop)) {
      if (isWccCampus(selectedPickup)) {
        Alert.alert('Destination required', 'Enter a different Chennai destination in the drop field.');
        return;
      }
      selectedDrop = WCC_ADDRESS;
      setDrop(WCC_ADDRESS);
    }

    navigation.navigate('RideResults', {
      pickup: selectedPickup,
      drop: selectedDrop,
    });
  };

  const showComingSoon = (feature: string) => {
    Alert.alert(feature, 'This feature will be developed in the next stage.');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              PROXI<Text style={styles.logoPink}>-RIDE</Text>
            </Text>
            <Text style={styles.tagline}>Your campus. Your ride.</Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
            accessibilityLabel="Open profile"
          >
            <Text style={styles.profileIcon}>P</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeSmall}>WELCOME BACK</Text>
          <Text style={styles.welcomeTitle}>Where are you going?</Text>
          <Text style={styles.welcomeSubtitle}>
            Get a real road route to or from Women’s Christian College.
          </Text>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.cardTitle}>Plan a route</Text>

          <View style={styles.locationRow}>
            <View style={styles.locationSymbols}>
              <View style={styles.pickupDot} />
              <View style={styles.locationLine} />
              <View style={styles.dropDot} />
            </View>

            <View style={styles.inputColumn}>
              <Text style={styles.inputLabel}>PICKUP LOCATION</Text>
              <TextInput
                style={styles.locationInput}
                placeholder="WCC Campus is the default pickup"
                placeholderTextColor={colors.secondaryText}
                value={pickup}
                onChangeText={setPickup}
                returnKeyType="next"
              />

              <View style={styles.inputDivider} />

              <Text style={styles.inputLabel}>DROP LOCATION</Text>
              <TextInput
                style={styles.locationInput}
                placeholder="Enter a real Chennai address or place"
                placeholderTextColor={colors.secondaryText}
                value={drop}
                onChangeText={setDrop}
                returnKeyType="done"
              />
            </View>
          </View>

          <Text style={styles.campusHint}>
            Either pickup or drop must be Women’s Christian College. The other endpoint is entered as a real Chennai address; Google Routes API resolves it and calculates the road route.
          </Text>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
            activeOpacity={0.85}
          >
            <Text style={styles.searchButtonText}>Get Road Directions</Text>
            <Text style={styles.searchArrow}>→</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick access</Text>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('MyRides')}
          >
            <View style={[styles.actionIcon, styles.iconPink]}>
              <Text style={styles.actionEmoji}>🎫</Text>
            </View>
            <Text style={styles.actionTitle}>My Bookings</Text>
            <Text style={styles.actionSubtitle}>View your rides</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View style={[styles.actionIcon, styles.iconPurple]}>
              <Text style={styles.actionEmoji}>🔔</Text>
            </View>
            <Text style={styles.actionTitle}>Notifications</Text>
            <Text style={styles.actionSubtitle}>Stay updated</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => showComingSoon('Help & Support')}
          >
            <View style={[styles.actionIcon, styles.iconPeach]}>
              <Text style={styles.actionEmoji}>💬</Text>
            </View>
            <Text style={styles.actionTitle}>Help & Support</Text>
            <Text style={styles.actionSubtitle}>Demo information</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.safetyCard}>
          <View style={styles.safetyIcon}>
            <Text style={styles.safetyEmoji}>🛡️</Text>
          </View>

          <View style={styles.safetyTextContainer}>
            <Text style={styles.safetyTitle}>Route planning</Text>
            <Text style={styles.safetyDescription}>
              Real address-based road directions only. This screen does not match passengers and drivers or coordinate rides.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Route planning</Text>
        </View>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🗺️</Text>
          <Text style={styles.emptyTitle}>Ready for directions</Text>
          <Text style={styles.emptyDescription}>
            Your road route and available alternatives will appear after you enter a destination.
          </Text>
        </View>

        <Text style={styles.footerText}>
          Made for campus communities
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 25,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 0.5,
  },
  logoPink: {
    color: colors.primary,
  },
  tagline: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIcon: {
    color: colors.primaryDark,
    fontSize: 19,
    fontWeight: '800',
  },
  welcomeSection: {
    marginTop: 30,
    marginBottom: 20,
  },
  welcomeSmall: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  welcomeTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.text,
    marginTop: 7,
  },
  welcomeSubtitle: {
    color: colors.secondaryText,
    fontSize: 14,
    marginTop: 6,
  },
  searchCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 20,
  },
  locationRow: {
    flexDirection: 'row',
  },
  locationSymbols: {
    width: 25,
    alignItems: 'center',
    paddingTop: 8,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  locationLine: {
    height: 42,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
  },
  dropDot: {
    width: 12,
    height: 12,
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  inputColumn: {
    flex: 1,
    marginLeft: 8,
  },
  inputLabel: {
    fontSize: 10,
    color: colors.secondaryText,
    fontWeight: '800',
    letterSpacing: 1,
  },
  locationInput: {
    color: colors.text,
    fontSize: 14,
    paddingVertical: 9,
  },
  inputDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 7,
  },
  campusHint: {
    color: colors.secondaryText,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 12,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: 13,
    paddingVertical: 15,
    paddingHorizontal: 18,
    marginTop: 22,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  searchArrow: {
    color: colors.white,
    fontSize: 20,
    marginLeft: 10,
    fontWeight: '700',
  },
  sectionHeader: {
    marginTop: 27,
    marginBottom: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '31.5%',
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  iconPink: {
    backgroundColor: '#FCE0EB',
  },
  iconPurple: {
    backgroundColor: '#EEE5FF',
  },
  iconPeach: {
    backgroundColor: '#FFE9DC',
  },
  actionEmoji: {
    fontSize: 20,
  },
  actionTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  actionSubtitle: {
    color: colors.secondaryText,
    fontSize: 9,
    marginTop: 5,
    textAlign: 'center',
  },
  safetyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCE5EE',
    borderRadius: 16,
    padding: 15,
    marginTop: 23,
  },
  safetyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safetyEmoji: {
    fontSize: 21,
  },
  safetyTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  safetyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  safetyDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.secondaryText,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 30,
    marginBottom: 9,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyDescription: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  footerText: {
    color: colors.secondaryText,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 25,
  },
});

export default PassengerHomeScreen;
