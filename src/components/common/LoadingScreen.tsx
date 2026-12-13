import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import colors from '../../theme/colors';

type Props = {
  message?: string;
};

const LoadingScreen = ({
  message = 'Please wait...',
}: Props) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color={colors.primary}
      />

      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  message: {
    color: colors.secondaryText,
    marginTop: 15,
    fontSize: 14,
  },
});

export default LoadingScreen;