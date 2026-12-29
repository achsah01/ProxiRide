
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  Pressable,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import AppHeader from '../../../components/common/AppHeader';
import AppButton from '../../../components/common/AppButton';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';

const categories = [
  'Safety concern',
  'Booking issue',
  'App problem',
  'Vehicle concern',
  'Other',
];

const DriverIncidentReportScreen = () => {
  const navigation = useNavigation();
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [rideId, setRideId] = useState('');

  const handleSubmit = () => {
    if (!category) {
      Alert.alert('Select a category', 'Please choose an incident category.');
      return;
    }

    if (description.trim().length < 10) {
      Alert.alert(
        'Description too short',
        'Please enter at least 10 characters.',
      );
      return;
    }

    // Demo-only: no report is stored or transmitted.
    Alert.alert(
      'Demo report completed',
      'Your form was validated successfully. This report has not been saved or sent to anyone.',
      [
        {
          text: 'OK',
          onPress: () => {
            setCategory('');
            setDescription('');
            setRideId('');
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Incident Report"
        subtitle="Demo reporting form"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Demo only</Text>
          <Text style={styles.noticeText}>
            This form does not contact emergency services, college
            authorities, or any other person. For an immediate real-world
            safety concern, contact a trusted adult or appropriate local
            emergency services directly.
          </Text>
        </View>

        <Text style={styles.label}>Incident category *</Text>

        <View style={styles.categoryContainer}>
          {categories.map(item => {
            const selected = category === item;

            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.categoryOption,
                  selected && styles.categorySelected,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Ride reference ID (optional)</Text>

        <TextInput
          value={rideId}
          onChangeText={setRideId}
          placeholder="Enter a demo ride ID"
          placeholderTextColor={colors.secondaryText}
          style={styles.input}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Description *</Text>

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Describe the issue (at least 10 characters)"
          placeholderTextColor={colors.secondaryText}
          style={[styles.input, styles.descriptionInput]}
          multiline
          textAlignVertical="top"
          maxLength={1000}
        />

        <Text style={styles.counter}>
          {description.length}/1000 characters
        </Text>

        <AppButton
          title="Validate Demo Report"
          onPress={handleSubmit}
        />

        <Text style={styles.footer}>
          No live location, personal documents, or emergency details
          are collected by this demo form.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  notice: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  noticeTitle: {
    color: colors.warning,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  noticeText: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 20,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  categoryContainer: {
    gap: spacing.sm,
  },
  categoryOption: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    borderRadius: 10,
  },
  categorySelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  categoryText: {
    color: colors.text,
    fontSize: 14,
  },
  categoryTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    fontSize: 14,
  },
  descriptionInput: {
    minHeight: 130,
  },
  counter: {
    color: colors.secondaryText,
    textAlign: 'right',
    fontSize: 11,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  footer: {
    color: colors.secondaryText,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

export default DriverIncidentReportScreen;
