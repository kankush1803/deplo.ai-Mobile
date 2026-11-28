import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  incidentId: { color: '#94a3b8', fontSize: 14 },
});

export default function IncidentDetailsScreen({ route }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Incident Details</Text>
      <Text style={styles.incidentId}>Incident ID: {route.params.incidentId}</Text>
    </View>
  );
}
