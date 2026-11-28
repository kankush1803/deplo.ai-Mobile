import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignItems: 'center' },
  text: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  idle: { backgroundColor: '#94a3b822' },
  initiating: { backgroundColor: '#f59e0b22' },
  queued: { backgroundColor: '#f59e0b22' },
  building: { backgroundColor: '#3b82f622' },
  succeeded: { backgroundColor: '#10b98122' },
  failed: { backgroundColor: '#ef444422' },
});

const COLORS = {
  idle: '#94a3b8',
  initiating: '#f59e0b',
  queued: '#f59e0b',
  building: '#3b82f6',
  succeeded: '#10b981',
  failed: '#ef4444',
};

export function ActionStatusBadge({ status }) {
  return (
    <View style={[styles.container, styles[status]]}>
      <Text style={[styles.text, { color: COLORS[status] }]}>{status}</Text>
    </View>
  );
}
