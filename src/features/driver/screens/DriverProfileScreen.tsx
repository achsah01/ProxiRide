
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

import AppHeader from '../../../components/common/AppHeader';
import AppButton from '../../../components/common/AppButton';
import { useSignOut } from '../../../hooks/useSignOut';
import { useAuth } from '../../../context/AuthContext';
import {
  driverStatus,
  canPublishRides,
} from '../driverStatus';

import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

const DriverProfileScreen = () => {
  const { user } = useAuth();
  const signOut = useSignOut();

  const displayName = user?.name ?? 'Driver';

  return (
    <ScrollView style={styles.container}>
      <AppHeader
        title="My profile"
        subtitle="Driver account"
      />

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>D</Text>
        </View>

        <Text style={styles.name}>{displayName}</Text>

        <Text style={styles.email}>
          {user?.email ?? 'Demo account'}
        </Text>

        <Text style={styles.role}>DRIVER</Text>

        <Text style={styles.demoLabel}>
          DEMO ACCOUNT
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Verification overview
        </Text>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Driving licence</Text>
          <Text style={styles.pending}>
            {driverStatus.licenceApproved ? 'Approved (Demo)' : 'Pending'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Vehicle</Text>
          <Text style={styles.pending}>
            {driverStatus.vehicleApproved ? 'Approved (Demo)' : 'Pending'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Ride publishing</Text>
          <Text style={styles.locked}>
            {canPublishRides ? 'Enabled (Demo)' : 'Locked'}
          </Text>
        </View>

        <Text style={styles.info}>
          No driving licence or vehicle documents have been
          verified by this demonstration app.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Help and safety
        </Text>

        <Text style={styles.info}>
          PROXI-RIDE is a development prototype. Before any real
          transport activity, the college and responsible adults
          should review identity checks, transport safety,
          emergency procedures and data protection.
        </Text>
      </View>

      <View style={styles.logout}>
        <AppButton
          title="Sign out"
          variant="outline"
          onPress={signOut}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.xl,
    borderRadius: 16,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  avatarText: {
    color: colors.primaryDark,
    fontSize: 28,
    fontWeight: '800',
  },
  name: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  email: {
    color: colors.secondaryText,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  role: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  demoLabel: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: '800',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statusLabel: {
    color: colors.secondaryText,
    fontSize: 13,
  },
  pending: {
    color: colors.warning,
    fontWeight: '700',
    fontSize: 12,
  },
  locked: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: 12,
  },
  info: {
    color: colors.secondaryText,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  logout: {
    margin: spacing.lg,
  },
});

export default DriverProfileScreen;
