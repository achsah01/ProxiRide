import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import SmallButton from './SmallButton';
import colors from '../../theme/colors';
import ui from '../../theme/ui';

// Cancelling takes two taps and asks for an optional reason.
const CancelControl = ({
  label,
  onCancel,
}: {
  label: string;
  onCancel: (reason: string) => Promise<unknown>;
}) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) {
    return (
      <View style={ui.row}>
        <SmallButton title={label} tone="danger" onPress={() => setOpen(true)} />
      </View>
    );
  }

  return (
    <View>
      <View style={ui.row}>
        <TextInput
          style={[ui.input, ui.flex]}
          value={reason}
          onChangeText={setReason}
          placeholder="Reason (optional)"
          placeholderTextColor={colors.secondaryText}
          maxLength={200}
        />
      </View>
      <View style={ui.row}>
        <SmallButton title="Keep it" tone="outline" onPress={() => setOpen(false)} />
        <SmallButton
          title={busy ? 'Cancelling...' : 'Confirm cancel'}
          tone="danger"
          disabled={busy}
          onPress={async () => {
            setBusy(true);
            await onCancel(reason);
            setBusy(false);
          }}
        />
      </View>
    </View>
  );
};

export default CancelControl;
