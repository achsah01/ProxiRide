import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import {
  acknowledgePayment,
  cancelBooking,
  getPassengerBookings,
  type PassengerBooking,
} from '../../../services/api/bookingApi';
import SmallButton from '../../../components/trip/SmallButton';
import CancelControl from '../../../components/trip/CancelControl';
import {
  fareSplit,
  formatWhen,
  navigateTo,
  shortAddress,
  showError,
} from '../../../utils/trip';
import ui from '../../../theme/ui';

const statusText = (b: PassengerBooking) => {
  switch (b.status) {
    case 'PENDING':
      return 'WAITING FOR DRIVER APPROVAL';
    case 'ACCEPTED':
      return 'ACCEPTED';
    case 'IN_PROGRESS':
      return 'TRIP ACTIVE';
    case 'COMPLETED':
      return b.paymentAcknowledgedAt ? 'COMPLETED' : 'COMPLETED · PAYMENT DUE';
    case 'REJECTED':
      return 'DECLINED';
    default:
      return `CANCELLED BY ${
        b.cancelledBy === 'RIDER' ? 'YOU' : b.cancelledBy ?? 'SYSTEM'
      }`;
  }
};

const isPast = (b: PassengerBooking) =>
  b.status === 'REJECTED' ||
  b.status === 'CANCELLED' ||
  (b.status === 'COMPLETED' && !!b.paymentAcknowledgedAt);

const PassengerBookingsScreen = () => {
  const { user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const userId = user?.id ?? '';

  const { data, error, loading, refreshing, pull, reload } = useLive(
    useCallback(() => getPassengerBookings(userId), [userId]),
  );

  const run = (action: Promise<unknown>, title: string) =>
    action.catch(showError(title)).then(reload);

  const card = (b: PassengerBooking) => {
    const dropName = shortAddress(
      b.approvedDropoff ?? b.proposedDropoff ?? b.requestedDrop ?? b.ride.drop,
    );
    return (
      <View key={b.id} style={ui.card}>
        <Text style={ui.badge}>{statusText(b)}</Text>
        <Text style={ui.title}>
          {shortAddress(b.passengerPickup ?? b.ride.pickup)} → {dropName}
        </Text>
        <Text style={ui.text}>
          {formatWhen(b.ride.departureTime)} · {b.ride.driver.displayName}
        </Text>
        <Text style={ui.text}>
          {b.approvedDropoff ? 'Approved drop-off' : 'Requested drop-off'}: {dropName}
        </Text>
        <Text style={ui.fare}>₹{b.passengerFare ?? b.ride.farePerSeat}</Text>
        <Text style={ui.text}>
          {fareSplit(b.ride.farePerSeat, b.passengerDistanceMeters, b.rideDistanceMeters)}
        </Text>
        {!!b.cancelReason && <Text style={ui.text}>Reason: {b.cancelReason}</Text>}

        {b.otp && (
          <View style={ui.otpBox}>
            <Text style={ui.text}>Tell this OTP to your driver when you get in</Text>
            <Text style={ui.otp} accessibilityLabel={`OTP ${b.otp.split('').join(' ')}`}>
              {b.otp}
            </Text>
          </View>
        )}

        {b.status === 'IN_PROGRESS' && (
          <View style={ui.row}>
            <SmallButton
              title="Live tracking in Google Maps"
              onPress={() => navigateTo(dropName, b.proposedDropoffLat, b.proposedDropoffLng)}
            />
          </View>
        )}

        {b.status === 'COMPLETED' && !b.paymentAcknowledgedAt && (
          <View style={ui.row}>
            <SmallButton
              title="OK, I will pay"
              onPress={() => run(acknowledgePayment(b.id, userId), 'Could not update')}
            />
          </View>
        )}

        <View style={ui.row}>
          <SmallButton
            title={b.chatOpen ? 'Chat with driver' : 'Trip log'}
            tone="outline"
            onPress={() =>
              navigation.navigate('TripChat', {
                bookingId: b.id,
                title: b.ride.driver.displayName,
              })
            }
          />
        </View>

        {b.canCancel && (
          <CancelControl
            label={b.status === 'PENDING' ? 'Cancel request' : 'Cancel ride'}
            onCancel={reason => run(cancelBooking(b.id, userId, reason), 'Not cancelled')}
          />
        )}
        {!b.canCancel && b.status === 'ACCEPTED' && (
          <Text style={ui.text}>Cancellation closes 10 minutes before departure.</Text>
        )}
      </View>
    );
  };

  const current = data?.filter(b => !isPast(b)) ?? [];
  const past = data?.filter(isPast) ?? [];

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
      {data && current.length === 0 && <Text style={ui.empty}>No current rides.</Text>}
      {current.map(card)}
      {past.length > 0 && <Text style={ui.section}>Past rides</Text>}
      {past.map(card)}
    </ScrollView>
  );
};

export default PassengerBookingsScreen;
