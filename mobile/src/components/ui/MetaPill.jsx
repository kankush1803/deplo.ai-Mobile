import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, typography } from '@/theme/theme';

export default function MetaPill({ icon: Icon, label }) {
  return (
    <View style={styles.pill}>
      <View style={styles.circle}>
        {Icon ? <Icon size={20} color={colors.ink} strokeWidth={1.75} /> : null}
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
    gap: 10,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.metaIconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
});
