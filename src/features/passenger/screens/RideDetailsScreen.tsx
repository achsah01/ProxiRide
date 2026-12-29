import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import {
  getDropoffOptions,
  type DropoffOption,
} from '../../../services/api/rideApi';
import { createBooking } from '../../../services/api/bookingApi';
import SmallButton from '../../../components/trip/SmallButton';
import { fareSplit, formatWhen, shortAddress, showError } from '../../../utils/trip';
import colors from '../../../theme/colors';
import ui from '../../../theme/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'RideDetails'>;

// Ride details, drop-off choice, fare split and seat request on one screen.
const RideDetailsScreen = ({ navigation, route }: Props) => {
  const { ride, pickup, drop } = route.params;
  const { user } = useAuth();

  const [options, setOptions] = useState<DropoffOption[]>([]);
  const [selected, setSelected] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDropoffOptions(ride.id, pickup, drop);
      setOptions([result.destinationOption, ...result.recommendations]);
      setNote(
        result.recommendationsError
          ? 'Nearby stop suggestions are unavailable right now. You can still book to your destination.'
          : null,
      );
      setSelected(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load drop-off points.');
    } finally {
      setLoading(false);
    }
  }, [ride.id, pickup, drop]);

  useEffect(() => {
    load();
  }, [load]);

  const choice = options[selected];

  const request = async () => {
    if (!user) return;
    if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
      Alert.alert('Mobile number needed', 'Enter a valid 10-digit mobile number so your driver can call you.');
      return;
    }

    setSending(true);
    try {
      await createBooking({
        rideId: ride.id,
        passengerId: user.id,
        pickup,
        drop,
        phone,
        // The first option is the passenger's own destination.
        dropoff:
          selected > 0 && choice.location
            ? { name: choice.name, ...choice.location }
            : undefined,
      });
      navigation.navigate('PassengerTabs', { screen: 'MyRides' });
    } catch (err) {
      showError('Request not sent')(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>

      <View style={ui.card}>
        <Text style={ui.title}>{ride.driver.displayName}</Text>
        <Text style={ui.text}>
          {shortAddress(ride.pickup)} → {shortAddress(ride.drop)}
        </Text>
        <Text style={ui.text}>
          {formatWhen(ride.departureTime)} · {ride.availableSeats} seat(s) left ·{' '}
          {Math.round(ride.match.score)}% route match
        </Text>
      </View>

      <Text style={ui.section}>Choose your drop-off</Text>

      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <View style={ui.card}>
          <Text style={ui.error}>{error}</Text>
          <SmallButton title="Try again" onPress={load} />
        </View>
      ) : (
        options.map((option, index) => (
          <Pressable
            key={option.id ?? 'destination'}
            accessibilityRole="radio"
            accessibilityState={{ selected: index === selected }}
            onPress={() => setSelected(index)}
            style={[ui.card, styles.option, index === selected && styles.optionSelected]}
          >
            <View style={ui.flex}>
              <Text style={ui.badge}>
                {index === 0 ? 'YOUR DESTINATION' : 'SUGGESTED STOP'}
              </Text>
              <Text style={ui.title}>{index === 0 ? shortAddress(option.name) : option.name}</Text>
              <Text style={ui.text}>
                {fareSplit(ride.farePerSeat, option.distanceMeters, option.rideMeters)}
              </Text>
            </View>
            <Text style={ui.fare}>₹{option.fare}</Text>
          </Pressable>
        ))
      )}

      {note && <Text style={ui.text}>{note}</Text>}

      {!!choice && !error && (
        <View style={ui.card}>
          <Text style={ui.title}>Your mobile number</Text>
          <Text style={ui.text}>
            Shared with your driver only after she accepts, so she can call if you are late.
          </Text>
          <View style={ui.row}>
            <TextInput
              style={[ui.input, ui.flex]}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="10-digit mobile number"
              placeholderTextColor={colors.secondaryText}
              maxLength={16}
            />
          </View>
          <Text style={ui.text}>
            You pay the driver ₹{choice.fare} after the ride. Your OTP appears once she accepts.
          </Text>
          <View style={ui.row}>
            <SmallButton
              title={sending ? 'Sending...' : `Request 1 seat · ₹${choice.fare}`}
              disabled={sending}
              onPress={request}
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  back: { color: colors.primary, fontWeight: '700', marginBottom: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2, borderColor: colors.white },
  optionSelected: { borderColor: colors.primary },
});

export default RideDetailsScreen;
