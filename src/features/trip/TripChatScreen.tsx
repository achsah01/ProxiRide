import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { useLive } from '../../hooks/useLive';
import {
  getTimeline,
  sendMessage,
  type TimelineEvent,
} from '../../services/api/bookingApi';
import SmallButton from '../../components/trip/SmallButton';
import { formatWhen, showError } from '../../utils/trip';
import colors from '../../theme/colors';
import ui from '../../theme/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'TripChat'>;

const QUICK: Record<string, string> = {
  AT_PICKUP: 'I am at the pickup',
  ON_THE_WAY: 'On the way',
  RUNNING_5_MIN_LATE: 'Running 5 min late',
  WAITING_AT_GATE: 'Waiting at the gate',
};

export const eventText = (event: TimelineEvent) =>
  event.type === 'QUICK_STATUS' ? QUICK[event.content] ?? event.content : event.content;

// One timeline per booking: chat, quick statuses and state changes.
const TripChatScreen = ({ navigation, route }: Props) => {
  const { bookingId, title } = route.params;
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const { data, error, reload } = useLive(
    useCallback(() => getTimeline(bookingId, userId), [bookingId, userId]),
    4000,
  );

  const send = async (type: 'CHAT_MESSAGE' | 'QUICK_STATUS', content: string) => {
    setSending(true);
    try {
      await sendMessage(bookingId, userId, type, content);
      if (type === 'CHAT_MESSAGE') setDraft('');
      await reload();
    } catch (err) {
      showError('Not sent')(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior="padding">
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        <Text style={ui.title}>{title}</Text>
      </View>

      <ScrollView style={ui.flex} contentContainerStyle={ui.content}>
        {error && <Text style={ui.error}>{error}</Text>}
        {data?.events.map(event => {
          const system = event.type === 'STATE_CHANGE';
          const mine = event.senderId === userId;
          return (
            <View
              key={event.id}
              style={[styles.bubble, system ? styles.system : mine ? styles.mine : styles.theirs]}
            >
              <Text style={system ? ui.text : ui.strong}>{eventText(event)}</Text>
              <Text style={styles.time}>{formatWhen(event.createdAt)}</Text>
            </View>
          );
        })}
      </ScrollView>

      {data?.chatOpen ? (
        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.entries(QUICK).map(([code, label]) => (
              <Pressable
                key={code}
                accessibilityRole="button"
                style={styles.chip}
                disabled={sending}
                onPress={() => send('QUICK_STATUS', code)}
              >
                <Text style={styles.chipText}>{label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={ui.row}>
            <TextInput
              style={[ui.input, styles.draft]}
              value={draft}
              onChangeText={setDraft}
              placeholder="Type a message"
              placeholderTextColor={colors.secondaryText}
              maxLength={500}
            />
            <View>
              <SmallButton
                title="Send"
                disabled={sending || !draft.trim()}
                onPress={() => send('CHAT_MESSAGE', draft.trim())}
              />
            </View>
          </View>
        </View>
      ) : (
        data && <Text style={ui.empty}>Chat is open only while a booking is accepted or running.</Text>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  back: { color: colors.primary, fontWeight: '700' },
  bubble: { borderRadius: 14, padding: 10, marginBottom: 8, maxWidth: '85%' },
  system: { alignSelf: 'center', alignItems: 'center' },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primaryLight },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.white },
  time: { color: colors.secondaryText, fontSize: 10, marginTop: 3 },
  composer: { backgroundColor: colors.white, padding: 10 },
  chip: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  draft: { flex: 1 },
});

export default TripChatScreen;
