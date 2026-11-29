import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { mockLogs } from '@/data/mockData';
import { colors } from '@/theme/theme';

const LEVEL_COLORS = {
  info: colors.textSecondary,
  warn: colors.warning,
  error: colors.danger,
  success: colors.success,
};

export default function DeploymentLogsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [filter, setFilter] = useState('all');

  const filteredLogs = mockLogs.filter((l) => (filter === 'all' ? true : l.level === filter));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Build Logs</Text>
        <Text style={styles.subtitle}>Deployment {id}</Text>

        <View style={styles.filters}>
          {['all', 'info', 'warn', 'success'].map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView style={styles.terminal} contentContainerStyle={styles.terminalContent}>
        {filteredLogs.map((line) => (
          <View key={line.id} style={styles.logLine}>
            <Text style={styles.logTime}>{line.time}</Text>
            <Text style={[styles.logText, { color: LEVEL_COLORS[line.level] || colors.text }]}>
              {line.text}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, paddingBottom: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2, marginBottom: 12 },
  filters: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primaryDim, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  chipTextActive: { color: colors.primary },
  terminal: {
    flex: 1,
    backgroundColor: '#05080f',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  terminalContent: { padding: 12, gap: 10 },
  logLine: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  logTime: { color: colors.textMuted, fontSize: 11, fontFamily: 'monospace' },
  logText: { flex: 1, fontSize: 12, fontFamily: 'monospace', lineHeight: 17 },
});
