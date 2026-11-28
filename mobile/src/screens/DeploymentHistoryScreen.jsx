import React from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useDeployments } from '@/hooks/useDeployments';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { padding: 16, backgroundColor: '#1e293b' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  list: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: { flex: 1 },
  itemTitle: { color: '#fff', fontWeight: '600', fontSize: 16 },
  itemSub: { color: '#94a3b8', fontSize: 14, marginTop: 2 },
});

export default function DeploymentHistoryScreen({ route, navigation }) {
  const { projectId } = route.params;
  const { data, isLoading, error, refetch } = useDeployments(projectId);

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
        <Text style={{ color: '#ef4444' }}>Failed to load deployments</Text>
        <Pressable style={styles.retry} onPress={() => refetch()}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const list = data ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Deployment History</Text>
      </View>
      <FlatList
        style={styles.list}
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.item}
            onPress={() =>
              navigation.navigate('DeploymentDetails', { deploymentId: item.id })
            }
          >
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>{item.version}</Text>
              <Text style={styles.itemSub}>Status: {item.status}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
