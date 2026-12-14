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
    normalized === 'womens christian college'
  );
};

const PassengerHomeScreen = ({ navigation }: Props) => {
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [departureTime, setDepartureTime] = useState('09:00');

  const handleSearch = () => {
    const normalizedPickup = pickup.trim();
    const normalizedDrop = drop.trim();

    if (!normalizedPickup || !normalizedDrop) {
      Alert.alert(
        'Missing details',
        'Please enter both pickup and drop locations.',
      );
      return;
    }

    const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(departureTime.trim());
    if (!timeMatch || Number(timeMatch[1]) > 23 || Number(timeMatch[2]) > 59) {
      Alert.alert('Invalid sample time', 'Enter a time in 24-hour format, such as 09:00.');
      return;
    }

    if (!isWccCampus(normalizedPickup) && !isWccCampus(normalizedDrop)) {
      Alert.alert(
        'WCC Campus required',
        'For this campus demo, either pickup or drop must be WCC Campus.',
      );
      return;
    }

    navigation.navigate('RideResults', {
      pickup: normalizedPickup,
      drop: normalizedDrop,
      departureTime: departureTime.trim() || '09:00',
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
            Search sample routes connected to WCC Campus.
          </Text>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.cardTitle}>Find your demo route</Text>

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
                placeholder="Enter pickup point"
                placeholderTextColor={colors.secondaryText}
                value={pickup}
                onChangeText={setPickup}
                returnKeyType="next"
              />

              <View style={styles.inputDivider} />

              <Text style={styles.inputLabel}>DROP LOCATION</Text>
              <TextInput
                style={styles.locationInput}
                placeholder="Enter drop point"
                placeholderTextColor={colors.secondaryText}
                value={drop}
                onChangeText={setDrop}
                returnKeyType="done"
              />
            </View>
          </View>

          <Text style={styles.inputLabel}>SAMPLE DEPARTURE TIME (24-HOUR)</Text>
          <TextInput
            style={styles.locationInput}
            placeholder="09:00"
            placeholderTextColor={colors.secondaryText}
            value={departureTime}
            onChangeText={setDepartureTime}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
          />

          <Text style={styles.campusHint}>
            One location must be WCC Campus. Supported public demo points: Government Museum (Egmore), Marina Beach, Guindy National Park, T. Nagar, Egmore Station, Nungambakkam, Lighthouse, Saidapet and Nandanam.
          </Text>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
            activeOpacity={0.85}
          >
            <Text style={styles.searchButtonText}>Search Demo Rides</Text>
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
            <Text style={styles.safetyTitle}>Demo environment</Text>
            <Text style={styles.safetyDescription}>
              Sample data only. Do not arrange real journeys or share live
              location through this version.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming ride</Text>
        </View>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🛵</Text>
          <Text style={styles.emptyTitle}>No upcoming rides</Text>
          <Text style={styles.emptyDescription}>
            Your demo bookings will appear here.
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
