import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from
  '@react-navigation/native-stack';

import AppButton from '../../../components/common/AppButton';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import type { RootStackParamList } from '../../../navigation/types';
import { canPublishRides } from '../driverStatus';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DriverQuickLinks = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Manage your activity</Text>

      <AppButton
        title="Passenger requests"
        variant="secondary"
        onPress={() => navigation.navigate('DriverRideRequests')}
      />

      <View style={styles.gap} />

      <AppButton
        title="Manage rides"
        variant="secondary"
        onPress={() => navigation.navigate('DriverManageRides')}
      />

      <View style={styles.gap} />

      <AppButton
        title="Offer a ride"
        disabled={!canPublishRides}
        onPress={() => navigation.navigate('OfferRide')}
      />

      {!canPublishRides && (
        <Text style={styles.notice}>
          Ride publishing is locked until both licence and vehicle approval
          are complete.
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  gap: {
    height: spacing.sm,
  },
  notice: {
    color: colors.warning,
    fontSize: 12,
    marginTop: spacing.md,
    lineHeight: 18,
  },
});

export default DriverQuickLinks;