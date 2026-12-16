import React, { useState } from 'react';
import {
  Alert,
  Text,
  View,
  StyleSheet,
  Pressable,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';

import { useAuth } from '../../../context/AuthContext';
import AppButton from '../../../components/common/AppButton';
import AppInput from '../../../components/common/AppInput';
import AppHeader from '../../../components/common/AppHeader';

import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

const WCC_EMAIL_DOMAIN = '@wcc.edu.in';

const AuthScreen = ({ route, navigation }: Props) => {
  const { role } = route.params;
  const { signIn } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const roleTitle = role === 'passenger' ? 'Passenger' : 'Driver';

  const handleSubmit = () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      Alert.alert('Missing details', 'Enter your email and password.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      Alert.alert('Invalid email', 'Enter a valid email address.');
      return;
    }

    if (!normalizedEmail.endsWith(WCC_EMAIL_DOMAIN)) {
      Alert.alert(
        'WCC email required',
        'For this campus demo, use an email address ending in @wcc.edu.in.',
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Password too short',
        'Use at least 8 characters for this demo.',
      );
      return;
    }

    if (role !== 'passenger') {
      Alert.alert('Unavailable', 'This version supports individual route planning only.');
      return;
    }

    // Demo only: credentials are not checked or stored.
    signIn(normalizedEmail, role);
    navigation.replace('PassengerTabs');
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={`${roleTitle} ${isLogin ? 'Login' : 'Registration'}`}
        subtitle={
          role === 'passenger'
            ? 'Access your passenger account.'
            : 'Access your driver account.'
        }
        onBack={() => navigation.goBack()}
      />

      <View style={styles.form}>
        <AppInput
          label="WCC email address"
          value={email}
          onChangeText={setEmail}
          placeholder="name@wcc.edu.in"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <AppInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
        />

        <AppButton
          title={isLogin ? 'Login' : 'Create account'}
          onPress={handleSubmit}
        />

        <Pressable
          style={styles.toggle}
          onPress={() => setIsLogin(!isLogin)}
        >
          <Text style={styles.toggleText}>
            {isLogin
              ? "Don't have an account? Register"
              : 'Already have an account? Login'}
          </Text>
        </Pressable>

        <Text style={styles.demoNote}>
          WCC domain filter for demonstration only. This app does not verify
          mailbox ownership or authenticate passwords. Do not use real
          credentials in this demo.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 22,
    justifyContent: 'center',
  },
  form: {
    backgroundColor: colors.white,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggle: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  toggleText: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 14,
  },
  demoNote: {
    fontSize: 12,
    color: colors.secondaryText,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default AuthScreen;
