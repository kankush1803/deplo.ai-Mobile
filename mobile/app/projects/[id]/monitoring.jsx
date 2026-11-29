import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Activity, CheckCircle2, Clock } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { mockLatencyHistory } from '@/data/mockData';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

export default function ProjectMonitoringScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: projects = [] } = useProjects();
  const project = projects.find((p) => p.id === id) || projects[0];

  const maxMs = Math.max(...mockLatencyHistory.map((d) => d.ms), 200);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Monitoring</Text>
          <Text style={styles.subtitle}>{project?.name || 'Service'} • {project?.domain}</Text>
        </View>

        <View style={styles.metricsRow}>
          <MetricCard
            title="30d Uptime"
            value={`${project?.uptime ?? 99.95}%`}
            subtitle="SLA Target: 99.9%"
            icon={CheckCircle2}
            accent={colors.success}
          />
          <MetricCard
            title="Avg Response"
            value={`${project?.avgLatencyMs ?? 142}ms`}
            subtitle="p95 global"
            icon={Clock}
            accent={colors.primary}
          />
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Activity size={18} color={colors.primary} />
              <Text style={styles.chartTitle}>Response Latency (ms)</Text>
            </View>
            <StatusBadge status="healthy" label="Live" />
          </View>

          <View style={styles.barsWrap}>
            {mockLatencyHistory.map((point) => {
              const heightPct = Math.max(15, Math.round((point.ms / maxMs) * 100));
              return (
                <View key={point.label} style={styles.barCol}>
                  <Text style={styles.barValue}>{point.ms}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: `${heightPct}%` }]} />
                  </View>
                  <Text style={styles.barLabel}>{point.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Regional Health Checks</Text>
        {[
          { region: 'us-east-1 (N. Virginia)', status: 'healthy', latency: '94ms' },
          { region: 'eu-west-1 (Ireland)', status: 'healthy', latency: '148ms' },
          { region: 'ap-south-1 (Mumbai)', status: 'healthy', latency: '182ms' },
        ].map((check) => (
          <View key={check.region} style={styles.checkRow}>
            <View>
              <Text style={styles.regionName}>{check.region}</Text>
              <Text style={styles.regionLatency}>Latency: {check.latency}</Text>
            </View>
            <StatusBadge status={check.status} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  header: { marginBottom: 18 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 22,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  chartTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  barsWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    gap: 8,
  },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { color: colors.textSecondary, fontSize: 11, marginBottom: 4 },
  barTrack: {
    width: '70%',
    height: 95,
    backgroundColor: colors.bg,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  barLabel: { color: colors.textMuted, fontSize: 11, marginTop: 6 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  checkRow: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  regionName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  regionLatency: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
});
