
import React, { useState } from 'react';
import {
  Alert,
  Text,
  View,
  StyleSheet,
  Pressable,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';

import { useAuth } from '../../../context/AuthContext';
import AppButton from '../../../components/common/AppButton';
import AppInput from '../../../components/common/AppInput';
import AppHeader from '../../../components/common/AppHeader';

import {
  createDemoUser,
  getUsers,
} from '../../../services/api/userApi';

import colors from '../../../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

const WCC_EMAIL_DOMAIN = '@wcc.edu.in';

const AuthScreen = ({ route, navigation }: Props) => {
  const { role } = route.params;
  const { signIn } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const roleTitle = role === 'passenger' ? 'Passenger' : 'Driver';
  const apiRole = role === 'passenger' ? 'PASSENGER' : 'DRIVER';

  const handleSubmit = async () => {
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

    if (!isLogin && !displayName.trim()) {
      Alert.alert('Missing name', 'Enter your full name.');
      return;
    }

    setLoading(true);

    try {
      let account: { id: string; displayName: string };

      if (isLogin) {
        const users = await getUsers();

        const existingUser = users.find(
          item =>
            item.email.toLowerCase() === normalizedEmail &&
            item.role === apiRole,
        );

        if (!existingUser) {
          Alert.alert(
            `${roleTitle} account not found`,
            `Please register this email as a ${roleTitle.toLowerCase()} first.`,
          );
          return;
        }
        account = existingUser;
      } else {
        const created = await createDemoUser(
          normalizedEmail,
          displayName.trim(),
          apiRole,
        );
        account = created.user;
      }

      signIn({
        id: account.id,
        name: account.displayName,
        email: normalizedEmail,
        role,
      });
      navigation.replace(
        role === 'driver' ? 'DriverTabs' : 'PassengerTabs',
      );
    } catch (error) {
      Alert.alert(
        isLogin ? 'Login failed' : 'Registration failed',
        error instanceof Error
          ? error.message
          : 'Could not connect to the server. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={`${roleTitle} ${isLogin ? 'Login' : 'Registration'}`}
        subtitle={`Access your ${roleTitle.toLowerCase()} account.`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.form}>
        {!isLogin && (
          <AppInput
            label="Full name"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Enter your name"
            autoCapitalize="words"
          />
        )}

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
          title={
            loading
              ? 'Please wait...'
              : isLogin
                ? 'Login'
                : 'Create account'
          }
          onPress={handleSubmit}
          disabled={loading}
        />

        <Pressable
          style={styles.toggle}
          onPress={() => setIsLogin(!isLogin)}
          disabled={loading}
        >
          <Text style={styles.toggleText}>
            {isLogin
              ? "Don't have an account? Register"
              : 'Already have an account? Login'}
          </Text>
        </Pressable>

        <Text style={styles.demoNote}>
          Development demo only. Passwords are not verified or stored.
          Registration creates a database profile but does not verify
          identity or email ownership. Do not use real credentials or
          arrange real journeys through this version.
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
