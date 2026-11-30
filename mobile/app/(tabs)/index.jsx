import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, Rocket, GitBranch } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { useDeployments } from '@/hooks/useDeployments';
import { useAuthStore } from '@/store/useStore';
import PastelProjectCard from '@/components/ui/PastelProjectCard';
import SectionHeader from '@/components/ui/SectionHeader';
import { colors, radius, typography } from '@/theme/theme';

const CARD_VARIANTS = ['yellow', 'lavender', 'blue'];

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: projects = [], isRefetching: loadingProj, refetch: refetchProj } = useProjects();
  const { data: deployments = [], isRefetching: loadingDep, refetch: refetchDep } = useDeployments();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Services', count: projects.length, bg: colors.primaryLight },
    {
      id: 'healthy',
      label: 'Healthy',
      count: projects.filter((p) => p.status === 'healthy').length,
      bg: colors.chipGreen,
    },
    {
      id: 'degraded',
      label: 'Degraded',
      count: projects.filter((p) => p.status === 'degraded').length,
      bg: colors.chipPink,
    },
    {
      id: 'failed',
      label: 'Failed',
      count: projects.filter((p) => p.status === 'failed').length,
      bg: colors.chipBlue,
    },
  ];

  const filteredProjects = projects.filter((p) => {
    const q = query.toLowerCase();
    const matchesQuery =
      (p.name || '').toLowerCase().includes(q) ||
      (p.framework || '').toLowerCase().includes(q) ||
      (p.provider || '').toLowerCase().includes(q);
    const matchesCat = selectedCategory === 'all' || p.status === selectedCategory;
    return matchesQuery && matchesCat;
  });

  const onRefresh = () => {
    refetchProj();
    refetchDep();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingProj || loadingDep}
            onRefresh={onRefresh}
            tintColor={colors.ink}
          />
        }
      >
        {/* Greeting Header */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={styles.greetingName}>Hi, {user?.name?.split(' ')[0] || 'Ankush'}</Text>
            <Text style={styles.greetingSub}>Pro Member</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/settings')}
            style={styles.avatarRing}
          >
            <Text style={styles.avatarText}>
              {(user?.name || 'Ankush').slice(0, 1).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* Display Title */}
        <Text style={styles.displayTitle}>Monitor &{'\n'}Deploy Now!</Text>

        {/* Pill Search Bar */}
        <View style={styles.searchBar}>
          <View style={styles.searchIconCircle}>
            <Search size={18} color={colors.ink} strokeWidth={1.75} />
          </View>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search Project"
            placeholderTextColor="rgba(26, 26, 26, 0.55)"
          />
          <Pressable
            onPress={() => router.push('/(tabs)/projects')}
            hitSlop={8}
            accessibilityLabel="Filter"
          >
            <SlidersHorizontal size={20} color={colors.ink} strokeWidth={1.75} />
          </Pressable>
        </View>

        {/* Horizontal Pastel Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
          style={styles.chipsWrap}
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={({ pressed }) => [
                  styles.chip,
                  { backgroundColor: cat.bg },
                  active && styles.chipSelected,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.chipLabel}>{cat.label}</Text>
                <View style={styles.chipCountCircle}>
                  <Text style={styles.chipCountText}>{cat.count}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Large Pastel Project Cards */}
        <View style={styles.cardsStack}>
          {projects.length === 0 ? (
            <Pressable
              onPress={() => router.push('/providers/connect')}
              style={{
                backgroundColor: colors.cardYellow,
                borderRadius: radius.lg,
                padding: 24,
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Text style={{ ...typography.title, color: colors.ink }}>
                Connect Vercel or GitHub
              </Text>
              <Text style={{ ...typography.body, color: colors.textSecondary, textAlign: 'center' }}>
                Link your account to monitor live projects, builds, and logs.
              </Text>
              <View
                style={{
                  backgroundColor: colors.ink,
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: radius.pill,
                  marginTop: 4,
                }}
              >
                <Text style={{ color: colors.textOnDark, fontWeight: '700' }}>Connect Now</Text>
              </View>
            </Pressable>
          ) : (
            filteredProjects.slice(0, 2).map((project, index) => (
              <PastelProjectCard
                key={project.id}
                project={project}
                variant={CARD_VARIANTS[index % CARD_VARIANTS.length]}
                onPress={() => router.push(`/projects/${project.id}`)}
                onStartPress={() => router.push(`/projects/${project.id}/deployments`)}
              />
            ))
          )}
        </View>

        {/* Ongoing / Recent Deployments */}
        <View style={styles.ongoingSection}>
          <SectionHeader
            title="Recent Deployments"
            actionLabel="See all"
            onAction={() => router.push('/(tabs)/projects')}
          />
          <View style={styles.ongoingList}>
            {deployments.slice(0, 3).map((dep, idx) => {
              const thumbBg = [colors.cardLavender, colors.cardYellow, colors.cardBlue][idx % 3];
              return (
                <Pressable
                  key={dep.id}
                  onPress={() => router.push(`/deployments/${dep.id}`)}
                  style={({ pressed }) => [
                    styles.ongoingItem,
                    pressed && { backgroundColor: '#F0EFF4' },
                  ]}
                >
                  <View style={[styles.thumb, { backgroundColor: thumbBg }]}>
                    <Rocket size={28} color={colors.ink} strokeWidth={1.75} />
                  </View>
                  <View style={styles.ongoingBody}>
                    <Text style={styles.ongoingTitle} numberOfLines={1}>
                      {dep.projectName}
                    </Text>
                    <View style={styles.authorRow}>
                      <GitBranch size={12} color={colors.textSecondary} />
                      <Text style={styles.ongoingCaption} numberOfLines={1}>
                        {dep.branch} • {dep.commitSha} • {dep.author}
                      </Text>
                    </View>
                    <View style={styles.ongoingFooter}>
                      <Text style={styles.ongoingLessons}>{dep.duration} build</Text>
                      <Text
                        style={[
                          styles.ongoingPct,
                          dep.status === 'error' && { color: colors.danger },
                          dep.status === 'building' && { color: colors.primaryDark },
                        ]}
                      >
                        {dep.status === 'ready'
                          ? '100% Ready'
                          : dep.status === 'building'
                          ? 'Building...'
                          : dep.status === 'queued'
                          ? 'Queued'
                          : 'Failed'}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 120 },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingName: { ...typography.body, fontWeight: '700', color: colors.ink },
  greetingSub: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.avatarLime,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: colors.ink },
  displayTitle: {
    ...typography.display,
    color: colors.ink,
    marginTop: 24,
  },
  searchBar: {
    height: 56,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 18,
    marginTop: 24,
    gap: 12,
  },
  searchIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.metaIconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
  },
  chipsWrap: { marginTop: 24, marginHorizontal: -24 },
  chipsScroll: { paddingHorizontal: 24, gap: 12 },
  chip: {
    height: 48,
    paddingLeft: 20,
    paddingRight: 10,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipSelected: {
    borderColor: colors.ink,
  },
  chipLabel: { ...typography.body, fontWeight: '600', color: colors.ink },
  chipCountCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipCountText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  cardsStack: { marginTop: 32, gap: 20 },
  ongoingSection: { marginTop: 32 },
  ongoingList: { gap: 12 },
  ongoingItem: {
    height: 112,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ongoingBody: { flex: 1, justifyContent: 'space-between', height: 80 },
  ongoingTitle: { ...typography.title, color: colors.textPrimary },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ongoingCaption: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  ongoingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ongoingLessons: { ...typography.caption, color: colors.textSecondary },
  ongoingPct: { ...typography.labelSuccess },
});
