import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import PastelProjectCard from '@/components/ui/PastelProjectCard';
import { colors, radius, typography } from '@/theme/theme';

const FILTERS = [
  { id: 'all', label: 'All', bg: colors.primaryLight },
  { id: 'healthy', label: 'Healthy', bg: colors.chipGreen },
  { id: 'degraded', label: 'Degraded', bg: colors.chipPink },
  { id: 'failed', label: 'Failed', bg: colors.chipBlue },
];

const CARD_VARIANTS = ['yellow', 'lavender', 'blue'];

export default function ProjectsScreen() {
  const router = useRouter();
  const { data: projects = [], isRefetching, refetch } = useProjects();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = projects.filter((p) => {
    const q = query.toLowerCase();
    const matchesQuery =
      (p.name || '').toLowerCase().includes(q) ||
      (p.domain || '').toLowerCase().includes(q) ||
      (p.provider || '').toLowerCase().includes(q);
    const matchesFilter = filter === 'all' || p.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Projects</Text>
        <Text style={styles.subtitle}>{projects.length} connected services</Text>

        <View style={styles.searchBar}>
          <View style={styles.searchCircle}>
            <Search size={18} color={colors.ink} strokeWidth={1.75} />
          </View>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search projects or domains"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <Pressable
                key={f.id}
                style={[styles.chip, { backgroundColor: f.bg }, active && styles.chipActive]}
                onPress={() => setFilter(f.id)}
              >
                <Text style={styles.chipText}>{f.label}</Text>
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
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {projects.length === 0
                ? 'No projects yet. Connect Vercel or GitHub to sync your services.'
                : 'No projects match your filter.'}
            </Text>
            {projects.length === 0 ? (
              <Pressable
                onPress={() => router.push('/providers/connect')}
                style={{
                  marginTop: 14,
                  backgroundColor: colors.ink,
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: radius.pill,
                }}
              >
                <Text style={{ color: colors.textOnDark, fontWeight: '700' }}>
                  Connect Vercel or GitHub
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <PastelProjectCard
            project={item}
            variant={CARD_VARIANTS[index % CARD_VARIANTS.length]}
            onPress={() => router.push(`/projects/${item.id}`)}
            onStartPress={() => router.push(`/projects/${item.id}/monitoring`)}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  title: { ...typography.h1, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 4, marginBottom: 16 },
  searchBar: {
    height: 56,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 16,
    gap: 10,
    marginBottom: 14,
  },
  searchCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.metaIconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: { flex: 1, ...typography.body, color: colors.ink },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: { borderColor: colors.ink },
  chipText: { ...typography.caption, fontWeight: '700', color: colors.ink },
  listContent: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 120, gap: 20 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
