import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import CircularIconButton from '@/components/ui/CircularIconButton';
import { colors, radius, typography } from '@/theme/theme';

const LEVEL_COLORS = {
  info: '#E2E8F0',
  warn: '#FBBF24',
  error: '#F87171',
  success: '#34B358',
};

export default function DeploymentLogsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [filter, setFilter] = useState('all');

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['deployment-logs', id],
    queryFn: async () => {
      const { data } = await api.get(`/deployments/${id}/logs`);
      const raw = Array.isArray(data) ? data : data?.logs ?? [];
      return raw.map((l) => ({
        id: l.id,
        time: l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : l.time || '',
        level: (l.level || 'info').toLowerCase(),
        text: l.message || l.text || '',
      }));
    },
    enabled: !!id,
    refetchInterval: 5000,
  });

  const filteredLogs = logs.filter((l) => (filter === 'all' ? true : l.level === filter));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />
        <Text style={styles.title}>Build Logs</Text>
        <Text style={styles.subtitle}>Deployment {id}</Text>

        <View style={styles.filters}>
          {[
            { id: 'all', bg: colors.primaryLight },
            { id: 'info', bg: colors.chipBlue },
            { id: 'warn', bg: colors.cardYellow },
            { id: 'error', bg: colors.chipPink },
          ].map((f) => {
            const active = filter === f.id;
            return (
              <Pressable
                key={f.id}
                style={[styles.chip, { backgroundColor: f.bg }, active && styles.chipActive]}
                onPress={() => setFilter(f.id)}
              >
                <Text style={styles.chipText}>{f.id.toUpperCase()}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView style={styles.terminal} contentContainerStyle={styles.terminalContent}>
        {filteredLogs.length === 0 ? (
          <Text style={{ color: '#94A3B8', fontSize: 13 }}>
            {isLoading ? 'Loading build logs...' : 'No build logs available yet.'}
          </Text>
        ) : (
          filteredLogs.map((line) => (
            <View key={line.id} style={styles.logLine}>
              <Text style={styles.logTime}>{line.time}</Text>
              <Text style={[styles.logText, { color: LEVEL_COLORS[line.level] || '#F8FAFC' }]}>
                {line.text}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 14 },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  subtitle: { ...typography.caption, color: colors.textSecondary, marginTop: 4, marginBottom: 14 },
  filters: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: { borderColor: colors.ink },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  terminal: {
    flex: 1,
    backgroundColor: colors.ink,
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: radius.lg,
  },
  terminalContent: { padding: 18, gap: 12 },
  logLine: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  logTime: { color: '#94A3B8', fontSize: 11, fontFamily: 'monospace' },
  logText: { flex: 1, fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
});
