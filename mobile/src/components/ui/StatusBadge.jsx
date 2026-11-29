import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '@/theme/theme';

const STATUS_MAP = {
  idle: { bg: colors.surfaceMuted, text: colors.textSecondary, label: 'Idle' },
  sending: { bg: colors.primaryLight, text: colors.primaryDark, label: 'Sending' },
  sent: { bg: colors.chipGreen, text: colors.success, label: 'Sent' },
  healthy: { bg: colors.chipGreen, text: colors.success, label: 'Healthy' },
  ready: { bg: colors.chipGreen, text: colors.success, label: 'Ready' },
  resolved: { bg: colors.chipGreen, text: colors.success, label: 'Resolved' },
  degraded: { bg: colors.warningDim, text: colors.warning, label: 'Degraded' },
  warning: { bg: colors.warningDim, text: colors.warning, label: 'Warning' },
  building: { bg: colors.primaryLight, text: colors.primaryDark, label: 'Building' },
  info: { bg: colors.chipBlue, text: colors.ink, label: 'Info' },
  failed: { bg: colors.dangerDim, text: colors.danger, label: 'Failed' },
  error: { bg: colors.dangerDim, text: colors.danger, label: 'Error' },
  critical: { bg: colors.dangerDim, text: colors.danger, label: 'Critical' },
  open: { bg: colors.dangerDim, text: colors.danger, label: 'Open' },
};

export default function StatusBadge({ status = 'healthy', label }) {
  const key = String(status).toLowerCase();
  const style = STATUS_MAP[key] || {
    bg: colors.surfaceMuted,
    text: colors.textSecondary,
    label: status,
  };

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <View style={[styles.dot, { backgroundColor: style.text }]} />
      <Text style={[styles.text, { color: style.text }]}>{label || style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    gap: 6,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
