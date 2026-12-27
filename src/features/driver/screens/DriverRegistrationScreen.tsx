
import React, { useState } from 'react';
import {
  Alert,
  Text,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../navigation/types';
import {
  DriverPage,
  DriverButton,
  DriverField,
} from '../components/DriverUI';
import colors from '../../../theme/colors';
import { createDemoUser } from '../../../services/api/userApi';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DriverRegister'
>;

const DriverRegistrationScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleContinue = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      Alert.alert(
        'Missing details',
        'Please enter your name and college email.',
      );
      return;
    }

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!emailIsValid) {
      Alert.alert(
        'Invalid email',
        'Please enter a valid email address.',
      );
      return;
    }

    setSubmitting(true);

    try {
      await createDemoUser(cleanEmail, cleanName, 'DRIVER');

      Alert.alert(
        'Demo account created',
        'Your demo driver account has been saved. Email verification is the next demo step.',
        [
          {
            text: 'Continue',
            onPress: () => {
              navigation.navigate('DriverEmailVerification', {
                email: cleanEmail,
              });
            },
          },
        ],
      );
    } catch (err) {
      Alert.alert(
        'Registration unsuccessful',
        err instanceof Error
          ? `${err.message}\n\nIf this email already has an account, try signing in instead.`
          : 'Could not create the demo account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DriverPage>
      <Text style={styles.title}>Driver Registration</Text>

      <Text style={styles.subtitle}>
        Create your PROXI-RIDE demo driver account.
      </Text>

      <DriverField
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
      />

      <DriverField
        label="College email"
        value={email}
        onChangeText={setEmail}
        placeholder="name@college.edu"
        keyboardType="email-address"
      />

      <DriverButton
        label={
          submitting
            ? 'Creating account...'
            : 'Continue to email verification'
        }
        onPress={handleContinue}
        disabled={submitting}
      />

      <Text style={styles.note}>
        Demo only: this creates a test account in the development
        database. It does not verify college enrollment or email ownership.
      </Text>
    </DriverPage>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 15,
    color: colors.secondaryText,
    marginTop: 8,
    marginBottom: 28,
  },
  note: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 18,
    textAlign: 'center',
  },
});

export default DriverRegistrationScreen;
