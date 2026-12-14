
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList, DriverTabParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverCard,
} from '../components/DriverUI';

import {
  driverStatus,
  canPublishRides,
} from '../driverStatus';

import DriverVerificationStatus from '../components/DriverVerificationStatus';
import colors from '../../../theme/colors';

type Props = CompositeScreenProps<BottomTabScreenProps<DriverTabParamList, 'Dashboard'>, NativeStackScreenProps<RootStackParamList>>;

const DriverHomeScreen = ({ navigation }: Props) => {
  return (
    <DriverPage>
      <Text style={styles.title}>Driver Dashboard</Text>

      <Text style={styles.subtitle}>
        Welcome to PROXI-RIDE Driver.
      </Text>

      {/* Verification overview */}
      <DriverCard title="Verification overview">
        <Text style={styles.status}>
          Licence: {driverStatus.licenceApproved ? 'Approved' : 'Pending'}
        </Text>

        <Text style={styles.status}>
          Vehicle: {driverStatus.vehicleApproved ? 'Approved' : 'Pending'}
        </Text>

        <DriverVerificationStatus />

        <DriverButton
          label="View verification details"
          onPress={() => navigation.navigate('DriverVerification')}
        />
      </DriverCard>

      {/* Ride management */}
      <DriverCard title="Ride management">
        <Text style={styles.description}>
          Manage your demo rides and view their current availability.
        </Text>

        <DriverButton
          label="Offer a Ride"
          onPress={() => navigation.navigate('OfferRide')}
          disabled={!canPublishRides}
        />

        <DriverButton
          label="Manage My Rides"
          onPress={() => navigation.navigate('DriverManageRides')}
        />

        <DriverButton
          label="Trip History"
          onPress={() => navigation.navigate('DriverTripHistory')}
        />

        {!canPublishRides && (
          <Text style={styles.warning}>
            Ride publishing is locked until licence and vehicle
            approval are completed through a secure review process.
          </Text>
        )}
      </DriverCard>

      {/* Passenger requests */}
      <DriverCard title="Passenger requests">
        <Text style={styles.description}>
          View demo booking requests and manage pending passenger
          decisions.
        </Text>

        <DriverButton
          label="View Passenger Requests"
          onPress={() => navigation.navigate('DriverRideRequests')}
        />
      </DriverCard>

      {/* Demo notice */}
      <DriverCard title="Demo information">
        <Text style={styles.description}>
          PROXI-RIDE is currently in development. Verification,
          ride management and booking interactions are demo features.
          No real journeys or passenger transportation should be
          arranged through this version.
        </Text>
      </DriverCard>

      <DriverCard title="Safety and support">
  <Text style={styles.description}>
    Open the demonstration incident-reporting form.
  </Text>

  <DriverButton
    label="Report an Incident"
    onPress={() => navigation.navigate('DriverIncidentReport')}
  />
</DriverCard>
<DriverCard title="Account">
  <Text style={styles.description}>
    View your driver profile and account status.
  </Text>

  <DriverButton
    label="My Driver Profile"
    onPress={() => navigation.navigate('DriverProfile')}
  />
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
    marginBottom: 12,
  },
  warning: {
    color: colors.primaryDark,
    fontSize: 13,
    marginTop: 12,
    lineHeight: 19,
  },
});

export default DriverHomeScreen;
