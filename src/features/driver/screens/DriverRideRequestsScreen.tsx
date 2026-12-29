import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';

import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import {
  decideBooking,
  getDriverBookings,
  type BookingDecision,
} from '../../../services/api/bookingApi';
import SmallButton from '../../../components/trip/SmallButton';
import { fareSplit, formatWhen, shortAddress, showError } from '../../../utils/trip';
import ui from '../../../theme/ui';

// Only unanswered requests, best route match first (sorted by the server).
// Accepted passengers move to My Rides.
const DriverRideRequestsScreen = () => {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const [busy, setBusy] = useState<string | null>(null);
  const { data, error, loading, refreshing, pull, reload } = useLive(
    useCallback(() => getDriverBookings(userId), [userId]),
  );
  const requests = data?.filter(b => b.status === 'PENDING') ?? [];

  const decide = async (id: string, decision: BookingDecision) => {
    setBusy(id);
    try {
      await decideBooking(id, userId, decision);
    } catch (err) {
      showError('Could not update the request')(err);
    }
    await reload();
    setBusy(null);
  };

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <Text style={ui.heading}>Requests</Text>
      {error && <Text style={ui.error}>{error}</Text>}
      {loading && <Text style={ui.empty}>Loading...</Text>}
      {data && requests.length === 0 && <Text style={ui.empty}>No new requests.</Text>}

      {requests.map((b, index) => (
        <View key={b.id} style={ui.card}>
          <Text style={ui.badge}>
            {index === 0 ? 'BEST MATCH · ' : ''}
            {Math.round(b.matchScore ?? 0)}% ROUTE MATCH
          </Text>
          <Text style={ui.title}>{b.passenger.displayName}</Text>
          <Text style={ui.text}>For your ride on {formatWhen(b.ride.departureTime)}</Text>
          <Text style={ui.text}>
            Pickup: <Text style={ui.strong}>{shortAddress(b.passengerPickup ?? b.ride.pickup)}</Text>
          </Text>
          <Text style={ui.text}>
            Destination: <Text style={ui.strong}>{shortAddress(b.requestedDrop ?? b.ride.drop)}</Text>
          </Text>
          <Text style={ui.text}>
            Proposed drop-off:{' '}
            <Text style={ui.strong}>{shortAddress(b.proposedDropoff ?? b.ride.drop)}</Text>
          </Text>
          <Text style={ui.fare}>₹{b.passengerFare ?? b.ride.farePerSeat}</Text>
          <Text style={ui.text}>
            {fareSplit(b.ride.farePerSeat, b.passengerDistanceMeters, b.rideDistanceMeters)}
          </Text>
          <View style={ui.row}>
            <SmallButton
              title="Accept"
              disabled={busy !== null}
              onPress={() => decide(b.id, 'ACCEPT')}
            />
            <SmallButton
              title="Reject"
              tone="danger"
              disabled={busy !== null}
              onPress={() => decide(b.id, 'REJECT')}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export default DriverRideRequestsScreen;
