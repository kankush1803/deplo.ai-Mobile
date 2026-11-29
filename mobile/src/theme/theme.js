import { MD3LightTheme } from 'react-native-paper';

export const colors = {
  // Brand & Surface
  primary: '#C3A9F5',
  primaryLight: '#E4D9FB',
  primaryDark: '#7B5BE0',
  accentLink: '#8E8CF0',
  background: '#FFFFFF',
  surfaceMuted: '#F7F5FB',
  surfaceCard: '#FAFAFA',

  // Pastels
  cardYellow: '#FBEB9C',
  cardLavender: '#C3A9F5',
  cardBlue: '#BFE3F5',
  chipGreen: '#E3F5DA',
  chipPink: '#FBD2E2',
  chipBlue: '#CDE8F8',
  avatarLime: '#C9F27A',

  // Neutrals & Semantic
  ink: '#0D0D0D',
  textPrimary: '#1A1A1A',
  textSecondary: '#6B6B6B',
  textMuted: '#8A8A8A',
  textOnDark: '#FFFFFF',
  border: '#E6E6E6',
  divider: '#E4E1EC',
  metaIconBg: '#F0F0F0',
  success: '#34B358',
  successDim: '#E3F5DA',
  warning: '#D97706',
  warningDim: '#FEF3C7',
  danger: '#C0392B',
  dangerDim: '#FDE2E2',
  overlayGlass: 'rgba(255, 255, 255, 0.85)',
};

export const radius = {
  sm: 12,
  md: 20,
  lg: 32,
  xl: 44,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
};

export const typography = {
  display: { fontSize: 36, lineHeight: 40, fontWeight: '700', letterSpacing: -0.36 },
  h1: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.25 },
  h2: { fontSize: 28, lineHeight: 32, fontWeight: '700', letterSpacing: -0.14 },
  h3: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.06 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  labelSuccess: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.success },
  link: { fontSize: 16, lineHeight: 22, fontWeight: '500', color: colors.accentLink },
};

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.ink,
    secondary: colors.primary,
    background: colors.background,
    surface: colors.surfaceCard,
    surfaceVariant: colors.surfaceMuted,
    onSurface: colors.textPrimary,
    onBackground: colors.textPrimary,
    outline: colors.border,
    error: colors.danger,
  },
};
