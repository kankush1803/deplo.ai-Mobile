import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '@/theme/theme';

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  line: {
    position: 'absolute',
    left: 13,
    top: 10,
    bottom: 24,
    width: 2,
    backgroundColor: colors.divider,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 32,
    marginBottom: 16,
    position: 'relative',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.border,
    position: 'absolute',
    left: 7,
    top: 3,
    borderWidth: 2,
    borderColor: colors.background,
  },
  dotCompleted: { backgroundColor: colors.success, borderColor: colors.success },
  dotActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
    transform: [{ scale: 1.2 }],
  },
  dotFailed: { backgroundColor: colors.danger, borderColor: colors.danger },
  body: { marginLeft: 4 },
  label: { ...typography.title, color: colors.ink, fontSize: 15 },
  status: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
});

export function DeploymentTimeline({ steps }) {
  const lastIndex = steps.length - 1;
  return (
    <View style={styles.container}>
      {lastIndex > 0 ? <View style={styles.line} /> : null}
      {steps.map((step) => {
        const dotCompleted = step.completed && !step.active;
        const dotActive = step.active && !step.completed;
        const dotFailed = step.failed;
        return (
          <View key={step.status} style={styles.step}>
            <View
              style={[
                styles.dot,
                dotCompleted && styles.dotCompleted,
                dotActive && styles.dotActive,
                dotFailed && styles.dotFailed,
              ]}
            />
            <View style={styles.body}>
              <Text style={styles.label}>{step.label}</Text>
              <Text style={styles.status}>{step.status}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
