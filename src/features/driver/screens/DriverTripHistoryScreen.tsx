import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import { getDriverRideHistory } from '../../../services/api/rideApi';
import SmallButton from '../../../components/trip/SmallButton';
import { formatWhen, km, shortAddress } from '../../../utils/trip';
import ui from '../../../theme/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'DriverTripHistory'>;

const DriverTripHistoryScreen = ({ navigation }: Props) => {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const { data, error, refreshing, pull } = useLive(
    useCallback(() => getDriverRideHistory(userId), [userId]),
    30000,
  );

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <SmallButton title="← Back" tone="outline" onPress={() => navigation.goBack()} />
      <Text style={[ui.heading, ui.section]}>Trip history</Text>
      {error && <Text style={ui.error}>{error}</Text>}
      {data?.length === 0 && <Text style={ui.empty}>No past rides yet.</Text>}

      {data?.map(ride => (
        <View key={ride.id} style={ui.card}>
          <Text style={ui.badge}>{ride.status}</Text>
          <Text style={ui.title}>
            {shortAddress(ride.pickup)} → {shortAddress(ride.drop)}
          </Text>
          <Text style={ui.text}>{formatWhen(ride.departureTime)}</Text>
          {ride.passengers.map(p => (
            <Text key={p.id} style={ui.text}>
              {p.name} · {shortAddress(p.dropoff ?? ride.drop)}
              {p.distanceMeters ? ` · ${km(p.distanceMeters)}` : ''} · ₹{p.fare ?? 0}
            </Text>
          ))}
          {ride.status === 'COMPLETED' && <Text style={ui.fare}>Total ₹{ride.totalFare}</Text>}
        </View>
      ))}
    </ScrollView>
  );
};

export default DriverTripHistoryScreen;
