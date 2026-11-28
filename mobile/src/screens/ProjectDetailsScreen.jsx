import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  projectId: { color: '#94a3b8', fontSize: 14 },
});

export default function ProjectDetailsScreen({ route }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Project Details</Text>
      <Text style={styles.projectId}>Project ID: {route.params.projectId}</Text>
    </View>
  );
}
