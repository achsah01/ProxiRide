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
  'DriverRegister'
>;

const DriverRegistrationScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleContinue = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Missing details', 'Please complete all fields.');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid college email.');
      return;
    }

    navigation.navigate('DriverEmailVerification', {
      email: email.trim().toLowerCase(),
    });
  };

  return (
    <DriverPage>
      <Text style={styles.title}>Driver Registration</Text>
      <Text style={styles.subtitle}>
        Create your PROXI-RIDE driver account.
      </Text>

      <DriverField
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="Enter your full name"
      />

      <DriverField
        label="College email"
        value={email}
        onChangeText={setEmail}
        placeholder="name@college.edu"
        keyboardType="email-address"
      />

      <DriverField
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        placeholder="Enter phone number"
        keyboardType="phone-pad"
      />

      <DriverButton
        label="Continue to email verification"
        onPress={handleContinue}
      />

      <Text style={styles.note}>
        Demo stage: registration details are not yet saved to a backend.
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
    marginTop: 18,
    textAlign: 'center',
  },
});

export default DriverRegistrationScreen;