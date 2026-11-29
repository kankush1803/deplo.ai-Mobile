import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Globe, GitBranch, Rocket, Activity, ChevronRight } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { useDeployments } from '@/hooks/useDeployments';
import StatusBadge from '@/components/ui/StatusBadge';
import MetricCard from '@/components/ui/MetricCard';
import { colors } from '@/theme/theme';

export default function ProjectDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: projects = [] } = useProjects();
  const { data: deployments = [] } = useDeployments(id);

  const project = projects.find((p) => p.id === id) || projects[0];

  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.notFound}>Project not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{project.name}</Text>
            <StatusBadge status={project.status} />
          </View>
          <Text style={styles.sub}>
            {project.framework} • {project.provider}
          </Text>

          <View style={styles.infoRow}>
            <Globe size={14} color={colors.textMuted} />
            <Text style={styles.infoText}>{project.domain}</Text>
            <GitBranch size={14} color={colors.textMuted} style={{ marginLeft: 10 }} />
            <Text style={styles.infoText}>{project.branch}</Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricCard
            title="Uptime"
            value={`${project.uptime}%`}
            subtitle="Last 30 days"
            icon={Activity}
            accent={colors.success}
          />
          <MetricCard
            title="Avg Latency"
            value={`${project.avgLatencyMs}ms`}
            subtitle="Global p95"
            icon={Rocket}
            accent={colors.primary}
          />
        </View>

        <View style={styles.navCards}>
          <Pressable
            style={styles.navCard}
            onPress={() => router.push(`/projects/${project.id}/deployments`)}
          >
            <View style={styles.navLeft}>
              <Rocket size={20} color={colors.primary} />
              <View>
                <Text style={styles.navTitle}>Deployments</Text>
                <Text style={styles.navSub}>{deployments.length} recent builds</Text>
              </View>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable
            style={styles.navCard}
            onPress={() => router.push(`/projects/${project.id}/monitoring`)}
          >
            <View style={styles.navLeft}>
              <Activity size={20} color={colors.success} />
              <View>
                <Text style={styles.navTitle}>Uptime & Monitoring</Text>
                <Text style={styles.navSub}>Latency chart & endpoint checks</Text>
              </View>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Latest Deployments</Text>
        {deployments.slice(0, 3).map((dep) => (
          <Pressable
            key={dep.id}
            style={styles.depCard}
            onPress={() => router.push(`/deployments/${dep.id}`)}
          >
            <View style={{ flex: 1 }}>
              <View style={styles.depTop}>
                <Text style={styles.depSha}>{dep.commitSha}</Text>
                <StatusBadge status={dep.status} />
              </View>
              <Text style={styles.depMsg} numberOfLines={1}>
                {dep.commitMessage}
              </Text>
              <Text style={styles.depTime}>
                {dep.author} • {dep.duration} • {dep.createdAt}
              </Text>
            </View>
            <ChevronRight size={16} color={colors.textMuted} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  notFound: { color: colors.text, padding: 24 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  header: { marginBottom: 18 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  infoText: { color: colors.textSecondary, fontSize: 13 },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  navCards: { gap: 10, marginBottom: 22 },
  navCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  navSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  depCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  depTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  depSha: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  depMsg: { color: colors.text, fontSize: 14, fontWeight: '500', marginBottom: 4 },
  depTime: { color: colors.textMuted, fontSize: 12 },
});
