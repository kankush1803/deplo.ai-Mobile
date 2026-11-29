import { MD3DarkTheme } from 'react-native-paper';

export const colors = {
  bg: '#090d16',
  surface: '#111827',
  surfaceElevated: '#1e293b',
  border: '#1f2937',
  borderLight: '#334155',
  primary: '#38bdf8',
  primaryDim: 'rgba(56, 189, 248, 0.14)',
  success: '#10b981',
  successDim: 'rgba(16, 185, 129, 0.14)',
  warning: '#f59e0b',
  warningDim: 'rgba(245, 158, 11, 0.14)',
  danger: '#ef4444',
  dangerDim: 'rgba(239, 68, 68, 0.14)',
  purple: '#a855f7',
  purpleDim: 'rgba(168, 85, 247, 0.14)',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
};

export const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    surface: colors.surface,
    surfaceVariant: colors.surfaceElevated,
    onSurface: colors.text,
    onBackground: colors.text,
    outline: colors.borderLight,
    error: colors.danger,
  },
};
