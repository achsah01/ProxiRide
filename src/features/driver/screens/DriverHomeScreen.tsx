
import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList, DriverTabParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import { getActiveRides } from '../../../services/api/rideApi';
import SmallButton from '../../../components/trip/SmallButton';
import { canPublishRides } from '../driverStatus';
import { formatWhen, shortAddress } from '../../../utils/trip';
import ui from '../../../theme/ui';

type Props = CompositeScreenProps<
  BottomTabScreenProps<DriverTabParamList, 'Dashboard'>,
  NativeStackScreenProps<RootStackParamList>
>;

const DriverHomeScreen = ({ navigation }: Props) => {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const { data, error, refreshing, pull } = useLive(
    useCallback(() => getActiveRides(userId), [userId]),
  );
  // A running journey matters more than the next one.
  const next = data?.find(r => r.status === 'IN_PROGRESS') ?? data?.[0];
  const pending = data?.reduce((n, r) => n + r.pendingCount, 0) ?? 0;

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <Text style={ui.heading}>Hi {user?.name ?? 'driver'}</Text>
      {error && <Text style={ui.error}>{error}</Text>}

      <View style={ui.card}>
        <Text style={ui.badge}>
          {next?.status === 'IN_PROGRESS' ? 'JOURNEY IN PROGRESS' : 'NEXT RIDE'}
        </Text>
        {next ? (
          <>
            <Text style={ui.title}>
              {shortAddress(next.pickup)} → {shortAddress(next.drop)}
            </Text>
            <Text style={ui.text}>
              {formatWhen(next.departureTime)} ·{' '}
              {next.passengers.filter(p => p.status !== 'COMPLETED').length} passenger(s)
            </Text>
            <View style={ui.row}>
              <SmallButton title="Manage ride" onPress={() => navigation.navigate('MyRides')} />
            </View>
          </>
        ) : (
          <Text style={ui.text}>No ride published.</Text>
        )}
      </View>

      {pending > 0 && (
        <View style={ui.row}>
          <SmallButton
            title={`${pending} new request(s)`}
            onPress={() => navigation.navigate('Requests')}
          />
        </View>
      )}
      <View style={ui.row}>
        <SmallButton
          title="Offer a ride"
          disabled={!canPublishRides}
          onPress={() => navigation.navigate('OfferRide')}
        />
      </View>
      <View style={ui.row}>
        <SmallButton title="Trip history" tone="outline" onPress={() => navigation.navigate('DriverTripHistory')} />
        <SmallButton title="Verification" tone="outline" onPress={() => navigation.navigate('DriverVerification')} />
      </View>
      <View style={ui.row}>
        <SmallButton title="Report an incident" tone="outline" onPress={() => navigation.navigate('DriverIncidentReport')} />
      </View>
    </ScrollView>
  );
};

export default DriverHomeScreen;
