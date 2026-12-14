
import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverCard,
} from '../components/DriverUI';
import { driverStatus, canPublishRides } from '../driverStatus';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DriverVerification'
>;

const DriverVerificationScreen = ({ navigation }: Props) => {
  const renderStatus = (approved: boolean) => (
    <Text style={[styles.status, approved ? styles.approved : styles.pending]}>
      {approved ? 'Demo approved' : 'Pending demo review'}
    </Text>
  );

  return (
    <DriverPage>
      <Text style={styles.title}>Driver Verification</Text>

      <Text style={styles.subtitle}>
        Your licence and vehicle checks must be approved before ride
        publishing can be enabled.
      </Text>

      <DriverCard title="Driving licence">
        {renderStatus(driverStatus.licenceApproved)}
        <Text style={styles.detail}>
          This is a simulated status. No licence document has been
          submitted or verified.
        </Text>
      </DriverCard>

      <DriverCard title="Vehicle verification">
        {renderStatus(driverStatus.vehicleApproved)}
        <Text style={styles.detail}>
          This is a simulated status. No vehicle document has been
          submitted or verified.
        </Text>
      </DriverCard>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>
          Demo verification only
        </Text>
        <Text style={styles.noticeText}>
          You can access your driver dashboard while checks are pending.
          Ride publishing remains locked until both checks are approved
          through a future secure verification process.
        </Text>
      </View>

      <Text style={styles.overall}>
        Ride publishing: {canPublishRides ? 'Enabled in demo' : 'Locked'}
      </Text>

      <DriverButton
        label="Go to Driver Dashboard"
        onPress={() => navigation.replace('DriverTabs')}
      />
    </DriverPage>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
  },
  subtitle: {
    color: colors.secondaryText,
    marginTop: 8,
    marginBottom: 22,
    lineHeight: 21,
  },
  status: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  pending: {
    color: colors.warning,
  },
  approved: {
    color: colors.success,
  },
  detail: {
    color: colors.secondaryText,
    lineHeight: 20,
  },
  notice: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 15,
    marginTop: 12,
  },
  noticeTitle: {
    color: colors.primaryDark,
    fontWeight: '800',
    marginBottom: 6,
  },
  noticeText: {
    color: colors.text,
    lineHeight: 21,
  },
  overall: {
    color: colors.text,
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 12,
  },
});

export default DriverVerificationScreen;
