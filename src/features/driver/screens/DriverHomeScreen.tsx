import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverCard,
} from '../components/DriverUI';
import { driverStatus, canPublishRides } from '../driverStatus';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'DriverHome'>;

const DriverHomeScreen = ({ navigation }: Props) => {
  return (
    <DriverPage>
      <Text style={styles.title}>Driver Dashboard</Text>
      <Text style={styles.subtitle}>Welcome to PROXI-RIDE Driver.</Text>

      <DriverCard title="Verification overview">
        <Text style={styles.status}>
          Licence: {driverStatus.licenceApproved ? 'Approved' : 'Pending'}
        </Text>
        <Text style={styles.status}>
          Vehicle: {driverStatus.vehicleApproved ? 'Approved' : 'Pending'}
        </Text>

        <DriverButton
          label="View verification details"
          onPress={() => navigation.navigate('DriverVerification')}
        />
      </DriverCard>

      <DriverCard title="Ride management">
        <Text style={styles.description}>
          Create and manage rides for other campus members.
        </Text>

        <DriverButton
          label="Offer a Ride"
          onPress={() => navigation.navigate('OfferRide')}
          disabled={!canPublishRides}
        />

        {!canPublishRides && (
          <Text style={styles.warning}>
            Ride publishing is locked until your licence and vehicle are
            both approved.
          </Text>
        )}
      </DriverCard>

      <DriverCard title="More features">
        <Text style={styles.description}>
          Passenger requests, accepted passengers, boarding PIN validation,
          trip history and incident reporting will be added in upcoming stages.
        </Text>
      </DriverCard>
    </DriverPage>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
  },
  subtitle: {
    color: colors.secondaryText,
    marginTop: 8,
    marginBottom: 22,
  },
  status: {
    color: colors.text,
    fontSize: 15,
    marginBottom: 9,
  },
  description: {
    color: colors.secondaryText,
    lineHeight: 21,
  },
  warning: {
    color: colors.primaryDark,
    fontSize: 13,
    marginTop: 12,
    lineHeight: 19,
  },
});

export default DriverHomeScreen;