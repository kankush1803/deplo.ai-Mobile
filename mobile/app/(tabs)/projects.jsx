import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Globe, ChevronRight, Server } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

const FILTERS = ['all', 'healthy', 'degraded', 'failed'];

export default function ProjectsScreen() {
  const router = useRouter();
  const { data: projects = [], isRefetching, refetch } = useProjects();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = projects.filter((p) => {
    const matchesQuery =
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.domain.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'all' || p.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Projects</Text>
        <Text style={styles.subtitle}>{projects.length} connected repositories</Text>

        <View style={styles.searchWrap}>
          <Search size={16} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search projects or domains..."
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No projects match your filter.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/projects/${item.id}`)}
          >
            <View style={styles.cardTop}>
              <View style={styles.nameRow}>
                <View style={styles.iconBox}>
                  <Server size={16} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardFramework}>
                    {item.framework} • {item.provider}
                  </Text>
                </View>
              </View>
              <StatusBadge status={item.status} />
            </View>

            <View style={styles.domainRow}>
              <Globe size={13} color={colors.textMuted} />
              <Text style={styles.domainText}>{item.domain}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.metaText}>Uptime: {item.uptime}%</Text>
              <Text style={styles.metaText}>Latency: {item.avgLatencyMs}ms</Text>
              <View style={styles.moreWrap}>
                <Text style={styles.moreText}>{item.lastDeployedAt}</Text>
                <ChevronRight size={16} color={colors.textMuted} />
              </View>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, paddingBottom: 8 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 2, marginBottom: 14 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    paddingVertical: 11,
    fontSize: 14,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryDim,
    borderColor: colors.primary,
  },
  chipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: colors.primary },
  listContent: { padding: 16, paddingTop: 8, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  cardFramework: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  domainRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  domainText: { color: colors.textSecondary, fontSize: 13 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  metaText: { color: colors.textMuted, fontSize: 12, fontWeight: '500' },
  moreWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  moreText: { color: colors.textSecondary, fontSize: 12 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 14 },
});
