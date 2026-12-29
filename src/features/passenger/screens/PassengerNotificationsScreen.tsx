import React, { useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/types';
import { useAuth } from '../../../context/AuthContext';
import { useLive } from '../../../hooks/useLive';
import { getUpdates } from '../../../services/api/bookingApi';
import { eventText } from '../../trip/TripChatScreen';
import { formatWhen } from '../../../utils/trip';
import ui from '../../../theme/ui';

// Real updates from bookings; in-app only until push notifications (Phase 7).
const PassengerNotificationsScreen = () => {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, error, refreshing, pull } = useLive(
    useCallback(() => getUpdates(userId), [userId]),
  );

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <Text style={ui.heading}>Updates</Text>
      {error && <Text style={ui.error}>{error}</Text>}
      {data?.length === 0 && <Text style={ui.empty}>Nothing yet.</Text>}
      {data?.map(event => (
        <Pressable
          key={event.id}
          style={ui.card}
          onPress={() =>
            navigation.navigate('TripChat', { bookingId: event.bookingId, title: 'Trip' })
          }
        >
          <Text style={ui.title}>{eventText(event)}</Text>
          <Text style={ui.text}>{formatWhen(event.createdAt)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

export default PassengerNotificationsScreen;
