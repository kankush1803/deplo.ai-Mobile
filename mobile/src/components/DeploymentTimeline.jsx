import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  line: { position: 'absolute', left: 14, top: 24, bottom: 24, width: 2, backgroundColor: '#334155' },
  step: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 28, marginBottom: 14, position: 'relative' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#94a3b8', position: 'absolute', left: 8, top: 4, borderWidth: 2, borderColor: '#0f172a' },
  dotCompleted: { backgroundColor: '#10b981', borderColor: '#10b981' },
  dotActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6', transform: [{ scale: 1.2 }] },
  body: { marginLeft: 4 },
  label: { color: '#fff', fontWeight: '600', fontSize: 14 },
  status: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
});

export function DeploymentTimeline({ steps }) {
  const lastIndex = steps.length - 1;
  return (
    <View style={styles.container}>
      {lastIndex > 0 && <View style={styles.line} />}
      {steps.map((step, i) => {
        const isLast = i === lastIndex;
        const dotCompleted = step.completed && !step.active;
        const dotActive = step.active && !step.completed;
        return (
          <View key={step.status} style={styles.step}>
            <View
              style={[styles.dot, dotCompleted && styles.dotCompleted, dotActive && styles.dotActive]}
            />
            {!isLast && (
              <View style={{ position: 'absolute', left: 14, top: 24, bottom: 0, width: 2, backgroundColor: '#334155' }} />
            )}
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
