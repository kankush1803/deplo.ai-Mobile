import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Clock, CheckCircle2, Activity } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { mockLatencyHistory } from '@/data/mockData';
import CircularIconButton from '@/components/ui/CircularIconButton';
import MetaPill from '@/components/ui/MetaPill';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

export default function ProjectMonitoringScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: projects = [] } = useProjects();
  const project = projects.find((p) => p.id === id) || projects[0];
  const maxMs = Math.max(...mockLatencyHistory.map((d) => d.ms), 200);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />

        <Text style={styles.title}>Live Monitoring</Text>
        <Text style={styles.subtitle}>
          {project?.name || 'Service'} • {project?.domain}
        </Text>

        <View style={styles.metaRow}>
          <MetaPill icon={CheckCircle2} label={`${project?.uptime ?? 99.95}% Uptime`} />
          <MetaPill icon={Clock} label={`${project?.avgLatencyMs ?? 142}ms p95`} />
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Activity size={20} color={colors.ink} />
              <Text style={styles.chartTitle}>Response Latency (ms)</Text>
            </View>
            <StatusBadge status="healthy" label="Live" />
          </View>

          <View style={styles.barsWrap}>
            {mockLatencyHistory.map((point) => {
              const heightPct = Math.max(18, Math.round((point.ms / maxMs) * 100));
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
        <View style={{ gap: 12 }}>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  metaRow: { flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 24 },
  chartCard: {
    backgroundColor: colors.cardLavender,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 28,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: { ...typography.title, color: colors.ink },
  barsWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    gap: 10,
  },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { fontSize: 11, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  barTrack: {
    width: '72%',
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: colors.primaryDark,
    borderRadius: 10,
  },
  barLabel: { fontSize: 11, fontWeight: '600', color: colors.textPrimary, marginTop: 6 },
  sectionTitle: { ...typography.h3, color: colors.ink, marginBottom: 14 },
  checkRow: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.md,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  regionName: { ...typography.title, color: colors.ink },
  regionLatency: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
});
