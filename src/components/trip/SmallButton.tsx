import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import colors from '../../theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  tone?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
};

const SmallButton = ({ title, onPress, tone = 'primary', disabled }: Props) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    onPress={onPress}
    style={[styles.button, styles[tone], disabled && styles.disabled]}
  >
    <Text style={[styles.label, tone !== 'primary' && styles[`${tone}Label`]]}>
      {title}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  outline: { backgroundColor: colors.white, borderColor: colors.primary },
  danger: { backgroundColor: colors.white, borderColor: colors.danger },
  disabled: { opacity: 0.45 },
  label: { color: colors.white, fontWeight: '800', fontSize: 13 },
  outlineLabel: { color: colors.primary },
  dangerLabel: { color: colors.danger },
});

export default SmallButton;
