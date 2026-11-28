import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, ActivityIndicator, StyleSheet, AppState } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useDeploymentPolling } from '@/hooks/useDeploymentPolling';
import { ActionStatusBadge } from '@/components/ActionStatusBadge';
import { DeploymentTimeline } from '@/components/DeploymentTimeline';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  deploymentId: { color: '#94a3b8', fontSize: 14, marginTop: 4 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  statusLabel: { color: '#94a3b8', fontSize: 13, marginRight: 8 },
  retry: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  retryText: { color: '#fff', fontWeight: 'bold' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  retryBtn: {
    backgroundColor: '#0ea5e9',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
});

const STATUS_ORDER = [
  'idle',
  'initiating',
  'queued',
  'building',
  'succeeded',
  'failed',
];

export default function DeploymentDetailsScreen({ route, navigation }) {
  const { deploymentId } = route.params;
  const queryClient = useQueryClient();
  const appState = useRef(AppState.currentState);

  const [deployment, setDeployment] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [refreshing, setRefreshing] = React.useState(false);

  const { mutateAsync: retryDeployment } = useMutation({
    mutationFn: () => api.post(`/deployments/${deploymentId}/retry`),
    onSuccess: () => {
      fetchDeployment();
      queryClient.invalidateQueries({ queryKey: ['deployments', deploymentId] });
    },
    onError: () => setError('Retry failed'),
  });

  const fetchDeployment = async () => {
    try {
      setError(null);
      const { data } = await api.get(`/deployments/${deploymentId}`);
      setDeployment(data);
    } catch {
      setError('Failed to load deployment');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDeployment();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDeployment();
  }, [deploymentId]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (appState.current.match(/inactive|background/) && next === 'active') {
        handleRefresh();
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, []);

  useDeploymentPolling(
    deployment?.status === 'initiating' || deployment?.status === 'queued' || deployment?.status === 'building',
    fetchDeployment,
    5000
  );

  if (!deployment) {
    if (error) {
      return (
        <View style={styles.error}>
          <Text style={{ color: '#ef4444' }}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return <View style={styles.loading}><ActivityIndicator size="large" color="#0ea5e9" /></View>;
  }

  const completed = STATUS_ORDER.indexOf(deployment.status);
  const steps = STATUS_ORDER.map((s, i) => ({
    status: s,
    label: s.charAt(0).toUpperCase() + s.slice(1),
    completed: i < completed,
    active: i === completed && deployment.status !== 'succeeded' && deployment.status !== 'failed',
  }));

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Deployment Details</Text>
        <Text style={styles.deploymentId}>ID: {deployment.id}</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status</Text>
          <ActionStatusBadge status={deployment.status} />
        </View>
        <DeploymentTimeline steps={steps} />
        {deployment.status === 'failed' && (
          <Pressable style={styles.retry} onPress={() => retryDeployment()}>
            <Text style={styles.retryText}>Retry Deployment</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}
