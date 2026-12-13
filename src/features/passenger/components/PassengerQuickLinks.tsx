import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from
  '@react-navigation/native-stack';

import AppButton from '../../../components/common/AppButton';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import type { RootStackParamList } from '../../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const PassengerQuickLinks = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Your account</Text>

      <AppButton
        title="My bookings"
        variant="secondary"
        onPress={() => navigation.navigate('PassengerBookings')}
      />

      <View style={styles.gap} />

      <AppButton
        title="Notifications"
        variant="secondary"
        onPress={() => navigation.navigate('PassengerNotifications')}
      />

      <View style={styles.gap} />

      <AppButton
        title="My profile"
        variant="outline"
        onPress={() => navigation.navigate('PassengerProfile')}
      />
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
});

export default PassengerQuickLinks;