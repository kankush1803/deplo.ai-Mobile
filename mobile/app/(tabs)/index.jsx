import React from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Rocket, AlertTriangle, CheckCircle2, ChevronRight, GitBranch } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { useDeployments } from '@/hooks/useDeployments';
import { useAlertsStore, useAuthStore } from '@/store/useStore';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const alerts = useAlertsStore((s) => s.alerts);
  const { data: projects = [], isRefetching: loadingProj, refetch: refetchProj } = useProjects();
  const { data: deployments = [], isRefetching: loadingDep, refetch: refetchDep } = useDeployments();

  const openAlerts = alerts.filter((a) => a.status === 'open');
  const healthyCount = projects.filter((p) => p.status === 'healthy').length;
  const avgUptime =
    projects.length > 0
      ? (projects.reduce((acc, p) => acc + (p.uptime || 99.9), 0) / projects.length).toFixed(2)
      : '99.95';

  const onRefresh = () => {
    refetchProj();
    refetchDep();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loadingProj || loadingDep}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back, {user?.name?.split(' ')[0] || 'Ankush'}</Text>
            <Text style={styles.subtitle}>All systems overview</Text>
          </View>
          <StatusBadge
            status={openAlerts.length > 0 ? 'warning' : 'healthy'}
            label={openAlerts.length > 0 ? `${openAlerts.length} Active` : 'All Clear'}
          />
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricsRow}>
            <MetricCard
              title="Uptime (30d)"
              value={`${avgUptime}%`}
              subtitle="Across all services"
              icon={Activity}
              accent={colors.success}
            />
            <MetricCard
              title="Projects"
              value={`${healthyCount}/${projects.length}`}
              subtitle="Healthy services"
              icon={CheckCircle2}
              accent={colors.primary}
            />
          </View>
          <View style={styles.metricsRow}>
            <MetricCard
              title="Deployments"
              value={`${deployments.length}`}
              subtitle="Recent builds"
              icon={Rocket}
              accent={colors.purple}
            />
            <MetricCard
              title="Open Alerts"
              value={`${openAlerts.length}`}
              subtitle={openAlerts.length > 0 ? 'Needs attention' : 'No incidents'}
              icon={AlertTriangle}
              accent={openAlerts.length > 0 ? colors.danger : colors.success}
            />
          </View>
        </View>

        {openAlerts.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Incidents</Text>
              <Pressable onPress={() => router.push('/(tabs)/alerts')}>
                <Text style={styles.seeAll}>View all</Text>
              </Pressable>
            </View>
            {openAlerts.slice(0, 2).map((alert) => (
              <Pressable
                key={alert.id}
                style={styles.alertCard}
                onPress={() => router.push('/(tabs)/alerts')}
              >
                <View style={styles.alertTop}>
                  <StatusBadge status={alert.severity} />
                  <Text style={styles.timeText}>{alert.createdAt}</Text>
                </View>
                <Text style={styles.alertTitle}>{alert.title}</Text>
                <Text style={styles.alertDesc} numberOfLines={2}>
                  {alert.message}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Deployments</Text>
            <Pressable onPress={() => router.push('/(tabs)/projects')}>
              <Text style={styles.seeAll}>Projects</Text>
            </Pressable>
          </View>
          {deployments.slice(0, 4).map((dep) => (
            <Pressable
              key={dep.id}
              style={styles.depCard}
              onPress={() => router.push(`/deployments/${dep.id}`)}
            >
              <View style={styles.depLeft}>
                <View style={styles.depTopRow}>
                  <Text style={styles.depProject}>{dep.projectName}</Text>
                  <StatusBadge status={dep.status} />
                </View>
                <Text style={styles.depMsg} numberOfLines={1}>
                  {dep.commitMessage}
                </Text>
                <View style={styles.depMeta}>
                  <GitBranch size={12} color={colors.textMuted} />
                  <Text style={styles.depMetaText}>
                    {dep.branch} • {dep.commitSha} • {dep.duration} • {dep.createdAt}
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: { color: colors.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  metricsGrid: { gap: 10, marginBottom: 22 },
  metricsRow: { flexDirection: 'row', gap: 10 },
  section: { marginBottom: 22 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  seeAll: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  alertCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    marginBottom: 10,
  },
  alertTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: { color: colors.textMuted, fontSize: 12 },
  alertTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  alertDesc: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  depCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  depLeft: { flex: 1, marginRight: 10 },
  depTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  depProject: { color: colors.text, fontSize: 15, fontWeight: '700' },
  depMsg: { color: colors.textSecondary, fontSize: 13, marginBottom: 6 },
  depMeta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  depMetaText: { color: colors.textMuted, fontSize: 12 },
});
