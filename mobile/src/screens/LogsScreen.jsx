import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  deploymentId: { color: '#94a3b8', fontSize: 14 },
});

export default function LogsScreen({ route }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Logs</Text>
      <Text style={styles.deploymentId}>Deployment ID: {route.params.deploymentId}</Text>
    </View>
  );
}
