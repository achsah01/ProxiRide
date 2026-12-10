import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverCard,
} from '../components/DriverUI';
import { driverStatus } from '../driverStatus';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DriverVerification'
>;

const DriverVerificationScreen = ({ navigation }: Props) => {
  const renderStatus = (approved: boolean) => (
    <Text style={[styles.status, approved ? styles.approved : styles.pending]}>
      {approved ? 'Approved' : 'Pending verification'}
    </Text>
  );

  return (
    <DriverPage>
      <Text style={styles.title}>Driver Verification</Text>
      <Text style={styles.subtitle}>
        Your documents must be reviewed before you can publish rides.
      </Text>

      <DriverCard title="Driving licence">
        {renderStatus(driverStatus.licenceApproved)}
        <Text style={styles.detail}>
          Licence submission and review will be connected to the backend.
        </Text>
      </DriverCard>

      <DriverCard title="Vehicle verification">
        {renderStatus(driverStatus.vehicleApproved)}
        <Text style={styles.detail}>
          Vehicle details and document review will be connected to the backend.
        </Text>
      </DriverCard>

      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          You can access your driver dashboard while verification is pending.
          Publishing rides remains locked until both checks are approved.
        </Text>
      </View>

      <DriverButton
        label="Go to Driver Dashboard"
        onPress={() => navigation.replace('DriverHome')}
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
    color: '#A66A00',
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
    marginTop: 5,
  },
  noticeText: {
    color: colors.text,
    lineHeight: 21,
  },
});

export default DriverVerificationScreen;