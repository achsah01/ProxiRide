import { StyleSheet } from 'react-native';
import colors from './colors';
import spacing from './spacing';

// Shared look for the booking and trip screens.
const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  heading: { color: colors.text, fontSize: 23, fontWeight: '800', marginBottom: spacing.md },
  section: { color: colors.text, fontSize: 16, fontWeight: '800', marginVertical: spacing.sm },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  flex: { flex: 1 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  text: { color: colors.secondaryText, fontSize: 13, lineHeight: 19, marginTop: 3 },
  strong: { color: colors.text, fontWeight: '700' },
  fare: { color: colors.primaryDark, fontSize: 22, fontWeight: '900', marginTop: spacing.sm },
  badge: { color: colors.primary, fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  otpBox: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  otp: { color: colors.primaryDark, fontSize: 34, fontWeight: '900', letterSpacing: 8 },
  input: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    minHeight: 44,
  },
  error: { color: colors.danger, marginBottom: spacing.sm },
  empty: { color: colors.secondaryText, textAlign: 'center', marginVertical: spacing.xl },
});

export default ui;
