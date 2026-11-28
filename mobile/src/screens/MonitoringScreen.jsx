import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
});

export default function MonitoringScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monitoring</Text>
    </View>
  );
}
