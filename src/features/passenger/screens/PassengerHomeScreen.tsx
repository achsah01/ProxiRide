
import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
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

import colors from '../../../theme/colors';
import PassengerQuickLinks from '../components/PassengerQuickLinks';

const PassengerHomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');

  const handleSearch = () => {
    if (!pickup.trim() || !drop.trim()) {
      Alert.alert(
        'Missing details',
        'Please enter both pickup and drop locations.',
      );
      return;
    }

    navigation.navigate('RideResults', {
      pickup: pickup.trim(),
      drop: drop.trim(),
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
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              PROXI<Text style={styles.logoPink}>-RIDE</Text>
            </Text>
            <Text style={styles.tagline}>Your campus. Your ride.</Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => showComingSoon('My Profile')}
            accessibilityLabel="Open profile"
          >
            <Text style={styles.profileIcon}>P</Text>
          </TouchableOpacity>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeSmall}>WELCOME BACK</Text>
          <Text style={styles.welcomeTitle}>Where are you going?</Text>
          <Text style={styles.welcomeSubtitle}>
            Find a ride and travel together.
          </Text>
        </View>

        {/* SEARCH CARD */}
        <View style={styles.searchCard}>
          <Text style={styles.cardTitle}>Find your ride</Text>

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
                placeholder="Where do you want to go?"
                placeholderTextColor={colors.secondaryText}
                value={drop}
                onChangeText={setDrop}
                returnKeyType="done"
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
            activeOpacity={0.85}
          >
            <Text style={styles.searchButtonText}>Search Rides</Text>
            <Text style={styles.searchArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* QUICK ACTIONS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick access</Text>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => showComingSoon('My Bookings')}
          >
            <View style={[styles.actionIcon, styles.iconPink]}>
              <Text style={styles.actionEmoji}>🎫</Text>
            </View>
            <Text style={styles.actionTitle}>My Bookings</Text>
            <Text style={styles.actionSubtitle}>View your rides</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => showComingSoon('Notifications')}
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
            <Text style={styles.actionSubtitle}>We can help</Text>
          </TouchableOpacity>
        </View>

        {/* SAFETY CARD */}
        <View style={styles.safetyCard}>
          <View style={styles.safetyIcon}>
            <Text style={styles.safetyEmoji}>🛡️</Text>
          </View>

          <View style={styles.safetyTextContainer}>
            <Text style={styles.safetyTitle}>Your safety matters</Text>
            <Text style={styles.safetyDescription}>
              Check ride and driver details before confirming a booking.
            </Text>
          </View>
        </View>

        {/* UPCOMING RIDE PLACEHOLDER */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming ride</Text>
        </View>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🛵</Text>
          <Text style={styles.emptyTitle}>No upcoming rides</Text>
          <Text style={styles.emptyDescription}>
            Your confirmed bookings will appear here.
          </Text>
        </View>

        <Text style={styles.footerText}>
          Made for campus communities ❤️
        </Text>
        <PassengerQuickLinks />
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
