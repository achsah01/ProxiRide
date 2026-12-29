import React, { useCallback, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import { cancelRide, getActiveRides } from '../../../services/api/rideApi';
import {
  cancelBooking,
  endTrip,
  startTrip,
  type DriverBooking,
} from '../../../services/api/bookingApi';
import SmallButton from '../../../components/trip/SmallButton';
import CancelControl from '../../../components/trip/CancelControl';
import {
  callPhone,
  formatWhen,
  navigateTo,
  shortAddress,
  showError,
} from '../../../utils/trip';
import colors from '../../../theme/colors';
import ui from '../../../theme/ui';

const RiderCard = ({
  rider,
  canStart,
  driverId,
  reload,
}: {
  rider: DriverBooking;
  canStart: boolean;
  driverId: string;
  reload: () => Promise<void>;
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const fare = rider.passengerFare ?? 0;
  const dropName = shortAddress(rider.approvedDropoff ?? rider.requestedDrop ?? '');

  const run = async (action: () => Promise<unknown>, title: string) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      showError(title)(err);
    }
    setOtp('');
    await reload();
    setBusy(false);
  };

  return (
    <View style={styles.rider}>
      <Text style={ui.badge}>
        {rider.status === 'ACCEPTED' ? 'WAITING FOR OTP' : rider.status === 'IN_PROGRESS' ? 'ON BOARD' : 'DROPPED OFF'}
      </Text>
      <Text style={ui.title}>{rider.passenger.displayName} · ₹{fare}</Text>
      <Text style={ui.text}>
        {shortAddress(rider.passengerPickup ?? '')} → {dropName}
      </Text>

      {rider.status === 'ACCEPTED' && (
        <>
          <View style={ui.row}>
            <TextInput
              style={[ui.input, ui.flex]}
              value={otp}
              onChangeText={value => setOtp(value.replace(/\D/g, ''))}
              keyboardType="number-pad"
              maxLength={4}
              placeholder="4-digit OTP"
              placeholderTextColor={colors.secondaryText}
            />
            <SmallButton
              title="Verify & start"
              disabled={busy || !canStart || otp.length !== 4}
              onPress={() => run(() => startTrip(rider.id, driverId, otp), 'Not started')}
            />
          </View>
          {!canStart && <Text style={ui.text}>OTP entry opens 30 minutes before departure.</Text>}
        </>
      )}

      {rider.status === 'IN_PROGRESS' && (
        <View style={ui.row}>
          <SmallButton
            title="Navigate to drop-off"
            tone="outline"
            onPress={() => navigateTo(dropName, rider.proposedDropoffLat, rider.proposedDropoffLng)}
          />
          <SmallButton
            title="End ride"
            disabled={busy}
            onPress={() =>
              Alert.alert('End ride?', `Drop off ${rider.passenger.displayName} and collect ₹${fare}.`, [
                { text: 'Not yet', style: 'cancel' },
                { text: 'End ride', onPress: () => run(() => endTrip(rider.id, driverId), 'Not ended') },
              ])
            }
          />
        </View>
      )}

      {rider.status === 'COMPLETED' && <Text style={ui.text}>Collect ₹{fare}</Text>}

      {rider.chatOpen && (
        <View style={ui.row}>
          {rider.passengerPhone && (
            <SmallButton title="Call" tone="outline" onPress={() => callPhone(rider.passengerPhone!)} />
          )}
          <SmallButton
            title="Chat"
            tone="outline"
            onPress={() =>
              navigation.navigate('TripChat', { bookingId: rider.id, title: rider.passenger.displayName })
            }
          />
        </View>
      )}

      {rider.status === 'ACCEPTED' && (
        <CancelControl
          label="Cancel booking / no-show"
          onCancel={reason => run(() => cancelBooking(rider.id, driverId, reason), 'Not cancelled')}
        />
      )}
    </View>
  );
};

const DriverManageRidesScreen = () => {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, error, loading, refreshing, pull, reload } = useLive(
    useCallback(() => getActiveRides(userId), [userId]),
  );

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <Text style={ui.heading}>My rides</Text>
      {error && <Text style={ui.error}>{error}</Text>}
      {loading && <Text style={ui.empty}>Loading...</Text>}
      {data?.length === 0 && <Text style={ui.empty}>No upcoming or running rides.</Text>}

      {data?.map(ride => (
        <View key={ride.id} style={ui.card}>
          <Text style={ui.badge}>
            {ride.status === 'IN_PROGRESS' ? 'IN PROGRESS' : 'UPCOMING'}
          </Text>
          <Text style={ui.title}>
            {shortAddress(ride.pickup)} → {shortAddress(ride.drop)}
          </Text>
          <Text style={ui.text}>
            {formatWhen(ride.departureTime)} · ₹{ride.farePerSeat} full route ·{' '}
            {ride.availableSeats}/{ride.totalSeats} seats free
          </Text>

          {ride.pendingCount > 0 && (
            <View style={ui.row}>
              <SmallButton
                title={`${ride.pendingCount} new request(s)`}
                onPress={() => navigation.navigate('DriverTabs', { screen: 'Requests' })}
              />
            </View>
          )}

          {ride.passengers.map(rider => (
            <RiderCard
              key={rider.id}
              rider={rider}
              canStart={ride.canStart}
              driverId={userId}
              reload={reload}
            />
          ))}

          {ride.status === 'IN_PROGRESS' && (
            <View style={ui.row}>
              <SmallButton title="Navigate to my destination" tone="outline" onPress={() => navigateTo(ride.drop)} />
            </View>
          )}

          {ride.status === 'UPCOMING' && (
            <CancelControl
              label="Cancel this ride"
              onCancel={() =>
                cancelRide(ride.id, userId).catch(showError('Not cancelled')).then(reload)
              }
            />
          )}
        </View>
      ))}

      <SmallButton title="Trip history" tone="outline" onPress={() => navigation.navigate('DriverTripHistory')} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  rider: { backgroundColor: colors.background, borderRadius: 12, padding: 12, marginTop: 12 },
});

export default DriverManageRidesScreen;
