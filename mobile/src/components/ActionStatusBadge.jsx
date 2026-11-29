import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '@/theme/theme';

const STYLES_MAP = {
  idle: { bg: colors.surfaceMuted, text: colors.textSecondary },
  initiating: { bg: colors.warningDim, text: colors.warning },
  queued: { bg: colors.warningDim, text: colors.warning },
  building: { bg: colors.primaryLight, text: colors.primaryDark },
  ready: { bg: colors.chipGreen, text: colors.success },
  succeeded: { bg: colors.chipGreen, text: colors.success },
  error: { bg: colors.dangerDim, text: colors.danger },
  failed: { bg: colors.dangerDim, text: colors.danger },
  sending: { bg: colors.primaryLight, text: colors.primaryDark },
  sent: { bg: colors.chipGreen, text: colors.success },
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
});

export function ActionStatusBadge({ status = 'idle' }) {
  const palette = STYLES_MAP[status] || STYLES_MAP.idle;
  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.text }]}>{status}</Text>
    </View>
  );
}
