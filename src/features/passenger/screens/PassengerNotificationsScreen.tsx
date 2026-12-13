import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AppHeader from '../../../components/common/AppHeader';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

const PassengerNotificationsScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <AppHeader title="Notifications" subtitle="Updates about your rides" />

      <View style={styles.card}>
        <Text style={styles.title}>Welcome to PROXI-RIDE</Text>
        <Text style={styles.message}>
          Your passenger dashboard is ready to explore.
        </Text>
        <Text style={styles.time}>Demo notification</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Booking updates</Text>
        <Text style={styles.message}>
          When the booking system is connected, ride confirmations and status
          updates will appear here.
        </Text>
        <Text style={styles.time}>Information</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  message: {
    color: colors.secondaryText,
    fontSize: 14,
    marginTop: spacing.sm,
    lineHeight: 21,
  },
  time: {
    color: colors.primary,
    fontSize: 12,
    marginTop: spacing.md,
  },
});

export default PassengerNotificationsScreen;