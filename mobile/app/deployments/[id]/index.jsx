import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  AppState,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Terminal, RotateCw, GitBranch, Clock, User, ExternalLink } from 'lucide-react-native';
import { useDeployments, useRetryDeployment, normalizeDeployment } from '@/hooks/useDeployments';
import { useDeploymentPolling } from '@/hooks/useDeploymentPolling';
import { api } from '@/services/api';
import CircularIconButton from '@/components/ui/CircularIconButton';
import { ActionStatusBadge } from '@/components/ActionStatusBadge';
import { DeploymentTimeline } from '@/components/DeploymentTimeline';
import { colors, radius, typography } from '@/theme/theme';

const STATUS_ORDER = ['idle', 'queued', 'building', 'ready'];

export default function DeploymentDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const appState = useRef(AppState.currentState);

  const { data: deployments = [], isLoading, refetch } = useDeployments();
  const retryMutation = useRetryDeployment();

  const [polledDeployment, setPolledDeployment] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [redeployState, setRedeployState] = useState('idle');
  const [redeployError, setRedeployError] = useState(null);

  const listMatch = deployments.find((d) => d.id === String(id));
  const deployment = polledDeployment || listMatch;

  // Polling is chosen over WebSocket/push here to keep deployment status updates reliable
  // across serverless APIs and Expo Go without maintaining a persistent socket connection.
  const fetchDeployment = useCallback(async () => {
    try {
      const { data } = await api.get(`/deployments/${id}`);
      const dep = data?.deployment || data;
      if (dep && dep.id) setPolledDeployment(normalizeDeployment(dep));
    } catch {
      // Keep existing cached deployment
    }
  }, [id]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchDeployment(), refetch()]);
    setRefreshing(false);
  }, [fetchDeployment, refetch]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      const active = next === 'active';
      setIsAppActive(active);
      if (appState.current.match(/inactive|background/) && active) {
        handleRefresh();
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, [handleRefresh]);

  const isPollingStatus =
    deployment?.status === 'building' ||
    deployment?.status === 'queued' ||
    deployment?.status === 'initiating';

  useDeploymentPolling(isAppActive && isPollingStatus, fetchDeployment, 5000);

  const handleRedeploy = async () => {
    if (!deployment || redeployState === 'sending') return;
    setRedeployState('sending');
    setRedeployError(null);
    try {
      await retryMutation.mutateAsync({
        projectId: deployment.projectId,
        deploymentId: deployment.id,
      });
      setRedeployState('queued');
      await fetchDeployment();
    } catch (err) {
      setRedeployState('failed');
      setRedeployError(err?.response?.data?.message || 'Redeploy failed. Please retry.');
    }
  };

  if (isLoading && !deployment) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.ink} />
        </View>
      </SafeAreaView>
    );
  }

  if (!deployment) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.content}>
          <CircularIconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          />
          <Text style={styles.notFound}>Deployment not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const normalizedStatus = deployment.status === 'error' ? 'failed' : deployment.status;
  const activeIdx = STATUS_ORDER.indexOf(
    normalizedStatus === 'initiating' ? 'queued' : normalizedStatus
  );
  const steps = STATUS_ORDER.map((stepStatus, i) => {
    const isFinal = stepStatus === 'ready';
    const isFailed = normalizedStatus === 'failed' && isFinal;
    return {
      status: isFailed ? 'error' : stepStatus,
      label: isFailed
        ? 'Error'
        : stepStatus.charAt(0).toUpperCase() + stepStatus.slice(1),
      completed:
        normalizedStatus === 'ready'
          ? true
          : normalizedStatus === 'failed'
          ? !isFinal
          : activeIdx >= 0 && i < activeIdx,
      active:
        normalizedStatus !== 'ready' &&
        normalizedStatus !== 'failed' &&
        i === activeIdx,
      failed: isFailed,
    };
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.ink} />
        }
      >
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />

        <View style={styles.header}>
          <View style={styles.topRow}>
            <Text style={styles.title}>{deployment.projectName}</Text>
            <ActionStatusBadge status={deployment.status} />
          </View>
          <Text style={styles.commitMsg}>{deployment.commitMessage}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <GitBranch size={18} color={colors.ink} />
            <Text style={styles.label}>Branch / Commit</Text>
            <Text style={styles.val}>
              {deployment.branch} ({deployment.commitSha})
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <User size={18} color={colors.ink} />
            <Text style={styles.label}>Triggered by</Text>
            <Text style={styles.val}>{deployment.author}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Clock size={18} color={colors.ink} />
            <Text style={styles.label}>Duration</Text>
            <Text style={styles.val}>
              {deployment.duration || '—'} • {deployment.createdAtFormatted || '—'}
            </Text>
          </View>
        </View>

        <View style={styles.timelineCard}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineTitle}>Status Timeline</Text>
            {isPollingStatus ? <Text style={styles.pollingTag}>Live polling</Text> : null}
          </View>
          <DeploymentTimeline steps={steps} />
        </View>

        {redeployError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{redeployError}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={() => router.push(`/deployments/${deployment.id}/logs`)}
          >
            <Terminal size={18} color={colors.textOnDark} />
            <Text style={styles.primaryBtnText}>View Build Logs</Text>
          </Pressable>

          {deployment.inspectorUrl || deployment.url ? (
            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
              onPress={() => Linking.openURL(deployment.inspectorUrl || deployment.url)}
            >
              <ExternalLink size={18} color={colors.ink} />
              <Text style={styles.secondaryBtnText}>
                Open in {deployment.provider === 'github' ? 'GitHub' : deployment.provider === 'vercel' ? 'Vercel' : 'Browser'}
              </Text>
            </Pressable>
          ) : null}

          {!deployment.provider ? (
            <View style={styles.redeployRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  redeployState === 'sending' && { opacity: 0.6 },
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
                onPress={handleRedeploy}
                disabled={redeployState === 'sending'}
              >
                {redeployState === 'sending' ? (
                  <ActivityIndicator size="small" color={colors.ink} />
                ) : (
                  <RotateCw size={18} color={colors.ink} />
                )}
                <Text style={styles.secondaryBtnText}>
                  {redeployState === 'sending'
                    ? 'Sending...'
                    : redeployState === 'queued'
                    ? 'Redeploy Queued'
                    : redeployState === 'failed'
                    ? 'Retry Redeploy'
                    : 'Trigger Redeploy'}
                </Text>
              </Pressable>
              {redeployState !== 'idle' ? <ActionStatusBadge status={redeployState} /> : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { ...typography.h2, color: colors.ink, marginTop: 24 },
  header: { marginTop: 20, marginBottom: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.h1, color: colors.ink, flex: 1, marginRight: 8 },
  commitMsg: { ...typography.body, color: colors.textSecondary, marginTop: 8 },
  card: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    marginBottom: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 12,
  },
  label: { ...typography.body, color: colors.textSecondary, flex: 1 },
  val: { ...typography.body, color: colors.ink, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.divider, marginHorizontal: 20 },
  timelineCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineTitle: { ...typography.title, color: colors.ink },
  pollingTag: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  errorBanner: {
    backgroundColor: colors.dangerDim,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: 14,
  },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  actions: { gap: 12 },
  primaryBtn: {
    height: 56,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: { color: colors.textOnDark, fontSize: 16, fontWeight: '700' },
  redeployRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  secondaryBtn: {
    flex: 1,
    height: 56,
    backgroundColor: colors.cardYellow,
    borderRadius: radius.pill,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
});
