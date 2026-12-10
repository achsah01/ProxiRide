import React, { useState } from 'react';
import { Alert, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverField,
} from '../components/DriverUI';
import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DriverEmailVerification'
>;

const DriverEmailVerificationScreen = ({ route, navigation }: Props) => {
  const [otp, setOtp] = useState('');

  const verifyDemoOtp = () => {
    if (!/^\d{6}$/.test(otp)) {
      Alert.alert('Invalid code', 'Enter a six-digit demo code.');
      return;
    }

    // Demo navigation only. No OTP is sent or actually verified.
    navigation.replace('DriverVerification');
  };

  return (
    <DriverPage>
      <Text style={styles.title}>College Email Verification</Text>

      <Text style={styles.description}>
        Email entered:
      </Text>
      <Text style={styles.email}>{route.params.email}</Text>

      <Text style={styles.description}>
        Email OTP delivery and server-side verification will be connected
        in a later backend stage.
      </Text>

      <DriverField
        label="Demo six-digit code"
        value={otp}
        onChangeText={setOtp}
        placeholder="Enter six digits"
        keyboardType="numeric"
      />

      <DriverButton
        label="Continue (demo only)"
        onPress={verifyDemoOtp}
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
    lineHeight: 21,
    marginBottom: 8,
  },
  email: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 22,
  },
});

export default DriverEmailVerificationScreen;