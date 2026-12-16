import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import { driverStatus } from '../driverStatus';

const StatusRow = ({
  label,
  approved,
}: {
  label: string;
  approved: boolean;
}) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.status, approved ? styles.approved : styles.pending]}>
      {approved ? 'Approved' : 'Pending'}
    </Text>
  </View>
);

const DriverVerificationStatus = () => {
  const allApproved =
    driverStatus.licenceApproved && driverStatus.vehicleApproved;

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Verification status</Text>

      <StatusRow
        label="Driving licence"
        approved={driverStatus.licenceApproved}
      />

      <StatusRow
        label="Vehicle documents"
        approved={driverStatus.vehicleApproved}
      />

      <Text style={styles.notice}>
        {allApproved
          ? 'Both demo approval flags are enabled.'
          : __DEV__
            ? 'Demo ride publishing is enabled only in this development build. Real driver verification is not complete.'
            : 'Ride publishing remains locked until licence and vehicle approval are completed.'}
      </Text>

      <Text style={styles.disclaimer}>
        These are local demo flags, not actual document verification.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 14,
  },
  status: {
    fontSize: 13,
    fontWeight: '700',
  },
  approved: {
    color: colors.success,
  },
  pending: {
    color: colors.warning,
  },
  notice: {
    color: colors.secondaryText,
    marginTop: spacing.md,
    lineHeight: 19,
  },
  disclaimer: {
    color: colors.warning,
    fontSize: 11,
    marginTop: spacing.sm,
  },
});

export default DriverVerificationStatus;