
import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
} from '../components/DriverUI';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DriverEmailVerification'
>;

const DriverEmailVerificationScreen = ({
  route,
  navigation,
}: Props) => {
  const handleContinue = () => {
    // Demo navigation only.
    // No email is sent and ownership is not verified.
    navigation.replace('DriverVerification');
  };

  return (
    <DriverPage>
      <Text style={styles.title}>
        College Email Verification
      </Text>

      <Text style={styles.description}>
        Your registered email address:
      </Text>

      <View style={styles.emailCard}>
        <Text style={styles.email}>
          {route.params.email}
        </Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>
          Demo verification pending
        </Text>

        <Text style={styles.statusDescription}>
          Email verification has not been completed. This demo
          does not send emails or verify email ownership.
        </Text>
      </View>

      <Text style={styles.note}>
        In a future secure version, a verification link or code
        will be sent through a verified email service.
      </Text>

      <DriverButton
        label="Continue to verification status"
        onPress={handleContinue}
      />
    </DriverPage>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
    marginBottom: 22,
  },
  description: {
    fontSize: 14,
    color: colors.secondaryText,
    marginBottom: 10,
  },
  emailCard: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  email: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 16,
  },
  statusCard: {
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 18,
  },
  statusTitle: {
    color: colors.warning,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  statusDescription: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
  },
  note: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 22,
  },
});

export default DriverEmailVerificationScreen;
