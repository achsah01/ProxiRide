import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import colors from '../../theme/colors';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
};

const AppHeader = ({
  title,
  subtitle,
  onBack,
}: Props) => {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      ) : null}

      <Text style={styles.title}>{title}</Text>

      {subtitle ? (
        <Text style={styles.subtitle}>{subtitle}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 22,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 15,
  },

  backText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },

  title: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
  },

  subtitle: {
    color: colors.secondaryText,
    fontSize: 14,
    marginTop: 7,
    lineHeight: 21,
  },
});

export default AppHeader;