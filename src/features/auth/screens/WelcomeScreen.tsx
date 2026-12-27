
import React from 'react';
import { SafeAreaView, StyleSheet, Text, View, Pressable } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>PROXI-RIDE</Text>
        <Text style={styles.tagline}>Your journey, simplified.</Text>
        <Text style={styles.heading}>Welcome!</Text>
        <Text style={styles.description}>
          Choose how you want to use PROXI-RIDE.
        </Text>

        <Pressable
          style={styles.passengerButton}
          onPress={() => navigation.navigate('Auth', { role: 'passenger' })}
        >
          <Text style={styles.buttonText}>Continue as Passenger</Text>
        </Pressable>

        <Pressable
          style={styles.driverButton}
          onPress={() => navigation.navigate('Auth', { role: 'driver' })}
        >
          <Text style={styles.buttonText}>Continue as Driver</Text>
        </Pressable>

        <Text style={styles.demoNote}>
          Development demonstration only. Driver and passenger accounts
          are not yet securely authenticated.
        </Text>
      </View>

      <Text style={styles.footer}>PROXI-RIDE © 2026</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'space-between',
    padding: 24,
  },
  content: { flex: 1, justifyContent: 'center' },
  logo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#172554',
    textAlign: 'center',
    letterSpacing: 1,
  },
  tagline: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 8,
    marginBottom: 60,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#172554',
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: '#64748B',
    marginBottom: 30,
  },
  passengerButton: {
    backgroundColor: '#1D4ED8',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  driverButton: {
    backgroundColor: '#0F766E',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  demoNote: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 22,
  },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    paddingVertical: 12,
  },
});

export default WelcomeScreen;
