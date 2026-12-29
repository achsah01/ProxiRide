import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AppHeader from '../../../components/common/AppHeader';
import AppButton from '../../../components/common/AppButton';
import { useSignOut } from '../../../hooks/useSignOut';
import { useAuth } from '../../../context/AuthContext';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

const PassengerProfileScreen = () => {
  const { user } = useAuth();
  const signOut = useSignOut();

  return (
    <ScrollView style={styles.container}>
      <AppHeader title="My profile" subtitle="Passenger account" />

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>P</Text>
        </View>

        <Text style={styles.name}>{user?.name ?? 'Passenger'}</Text>
        <Text style={styles.email}>{user?.email ?? 'Demo account'}</Text>
        <Text style={styles.role}>PASSENGER</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Help and safety</Text>
        <Text style={styles.info}>
          This is a demonstration app. Before any real rides are arranged,
          the college and responsible adults should review the transport,
          identity-checking and emergency procedures.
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
  container: { flex: 1, backgroundColor: colors.background },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.xl,
    borderRadius: 16,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: colors.primaryDark, fontSize: 28, fontWeight: '800' },
  name: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.md,
  },
  email: { color: colors.secondaryText, marginTop: spacing.xs },
  role: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    alignSelf: 'flex-start',
  },
  info: {
    color: colors.secondaryText,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  logout: { margin: spacing.lg },
});

export default PassengerProfileScreen;