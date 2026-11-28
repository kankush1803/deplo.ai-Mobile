import React from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useProjects } from '@/hooks/useProjects';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { padding: 16, backgroundColor: '#1e293b' },
  welcome: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  subtitle: { color: '#94a3b8', marginTop: 4 },
  list: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  retry: {
    backgroundColor: '#0ea5e9',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  item: {
    backgroundColor: '#1e293b',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemInfo: { flex: 1 },
  itemTitle: { color: '#fff', fontWeight: '600', fontSize: 16 },
  itemSub: { color: '#94a3b8', fontSize: 14, marginTop: 2 },
  badge: { backgroundColor: '#0ea5e922', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#0ea5e9', fontSize: 12, fontWeight: 'bold' },
  emptyText: { color: '#94a3b8', marginTop: 16 },
});

export default function DashboardScreen() {
  const { data, isLoading, error, refetch } = useProjects();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={{ color: '#ef4444' }}>Failed to load projects</Text>
        <Pressable style={styles.retry} onPress={() => refetch()}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const list = data ?? [];

  if (list.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No projects yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Dashboard</Text>
        <Text style={styles.subtitle}>Overview of your deployments</Text>
      </View>
      <FlatList
        style={styles.list}
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable style={styles.item}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Text style={styles.itemSub}>{item.deployments} deployments</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.status}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
