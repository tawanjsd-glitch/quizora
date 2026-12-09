import { StyleSheet } from 'react-native';
import { DefaultTheme } from 'react-native-paper';

export const COLORS = {
  primary: '#5B4BD6',
  primaryDark: '#4A3DB5',
  primaryLight: '#DDD9F7',
  bg: '#F7F6FD',
  card: '#FFFFFF',
  text: '#1F1F1F',
  sub: '#666666',
  border: '#E0E0E0',
  success: '#16A34A',
  danger: '#D9534F',
  warning: '#F59E0B',
};

export const paperTheme = {
  ...DefaultTheme,
  roundness: 12,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: COLORS.primaryLight,
    onPrimaryContainer: COLORS.primaryDark,
    secondaryContainer: COLORS.primaryLight,
    onSecondaryContainer: COLORS.primary,
    background: COLORS.bg,
    surface: '#FFFFFF',
    surfaceVariant: '#FFFFFF',
    onSurface: COLORS.text,
    onSurfaceVariant: COLORS.sub,
    outline: '#CCCCCC',
    error: COLORS.danger,
  },
};

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg, padding: 24 },
  loaderWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },

  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.sub, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginTop: 20, marginBottom: 10 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  mutedText: { fontSize: 13, color: COLORS.sub },

  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },

  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  badge: { backgroundColor: COLORS.primaryLight, borderRadius: 12, paddingVertical: 3, paddingHorizontal: 10, alignSelf: 'flex-start' },
  badgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  emptyBox: { alignItems: 'center', paddingVertical: 28, backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border },

  primaryButton: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  secondaryButton: { backgroundColor: COLORS.primaryLight, borderRadius: 10, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryButtonText: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  outlineButton: { backgroundColor: '#FFFFFF', borderRadius: 10, paddingVertical: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.primary },
  outlineButtonText: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  dangerButton: { backgroundColor: '#FDECEC', borderRadius: 10, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  dangerButtonText: { color: COLORS.danger, fontSize: 15, fontWeight: 'bold' },

  paperButton: { borderRadius: 10 },
  buttonContent: { paddingVertical: 6 },
  buttonLabel: { fontSize: 15, fontWeight: '600' },

  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#F8FAFC',
    fontSize: 15,
    color: COLORS.text,
  },
});
