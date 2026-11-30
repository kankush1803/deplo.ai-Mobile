import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, MoreHorizontal, Clock, BookOpen, Server, Rocket } from 'lucide-react-native';
import { useProjects } from '@/hooks/useProjects';
import { useDeployments } from '@/hooks/useDeployments';
import CircularIconButton from '@/components/ui/CircularIconButton';
import MetaPill from '@/components/ui/MetaPill';
import SectionHeader from '@/components/ui/SectionHeader';
import { colors, radius, typography } from '@/theme/theme';

export default function ProjectDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: projects = [] } = useProjects();
  const { data: deployments = [] } = useDeployments(id);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={{ padding: 24 }}>
          <CircularIconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          />
          <Text style={styles.notFound}>Project not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Row: Back & More */}
        <View style={styles.topRow}>
          <CircularIconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          />
          <CircularIconButton
            icon={MoreHorizontal}
            onPress={() => router.push(`/projects/${project.id}/monitoring`)}
            accessibilityLabel="More options"
          />
        </View>

        {/* Title h1 */}
        <Text style={styles.title} numberOfLines={2}>
          {project.name}
        </Text>
        <Text style={styles.sub}>
          {project.framework || 'Service'} • {project.domain || project.provider || 'manual'}
        </Text>

        {/* Hero Illustration Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroIllustration}>
            <View style={styles.heroCircle}>
              <Server size={56} color={colors.ink} strokeWidth={1.6} />
            </View>
            <View style={styles.heroBar1} />
            <View style={styles.heroBar2} />
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>
              {project.uptime ? `${project.uptime}% Uptime` : 'Synced'} • {project.provider || 'manual'}
            </Text>
          </View>
        </View>

        {/* Meta Pills Row */}
        <View style={styles.metaRow}>
          <MetaPill icon={Clock} label={`${project.avgLatencyMs ?? 0}ms avg`} />
          <MetaPill
            icon={BookOpen}
            label={`${project.deploymentsCount ?? deployments.length} Builds`}
          />
        </View>

        {/* Ongoing / Recent Deployments */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Deployments"
            actionLabel="See all"
            onAction={() => router.push(`/projects/${project.id}/deployments`)}
          />
          <View style={styles.list}>
            {deployments.map((dep, idx) => {
              const thumbBg = [colors.cardYellow, colors.primaryLight, colors.cardBlue][idx % 3];
              return (
                <Pressable
                  key={dep.id}
                  onPress={() => router.push(`/deployments/${dep.id}`)}
                  style={({ pressed }) => [
                    styles.listItem,
                    pressed && { backgroundColor: '#F0EFF4' },
                  ]}
                >
                  <View style={[styles.thumb, { backgroundColor: thumbBg }]}>
                    <Rocket size={26} color={colors.ink} strokeWidth={1.75} />
                  </View>
                  <View style={styles.itemBody}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {dep.commitMessage}
                    </Text>
                    <Text style={styles.itemAuthor}>
                      {dep.author} • {dep.branch} ({dep.commitSha})
                    </Text>
                    <View style={styles.itemFooter}>
                      <Text style={styles.itemLessons}>{dep.duration}</Text>
                      <Text
                        style={[
                          styles.itemPct,
                          dep.status === 'error' && { color: colors.danger },
                        ]}
                      >
                        {dep.status === 'ready'
                          ? '100% Ready'
                          : dep.status === 'building'
                          ? '65% Building'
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

        {/* Sticky Bottom CTA */}
      <View style={styles.stickyWrap}>
        <Pressable
          style={({ pressed }) => [styles.stickyBtn, pressed && { transform: [{ scale: 0.97 }] }]}
          onPress={() => router.push(`/projects/${project.id}/monitoring`)}
        >
          <Text style={styles.stickyBtnText}>Open Live Monitoring</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.reportBtn, pressed && { transform: [{ scale: 0.97 }] }]}
          onPress={() => router.push('/incidents/new')}
        >
          <Text style={styles.reportBtnText}>Report Incident</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 110 },
  notFound: { padding: 24, color: colors.ink },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.h1, color: colors.ink, marginTop: 24 },
  sub: { ...typography.body, color: colors.textSecondary, marginTop: 6 },
  heroCard: {
    height: 240,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    marginTop: 24,
    padding: 20,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroIllustration: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 12,
  },
  heroCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.cardYellow,
    borderWidth: 2,
    borderColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroBar1: {
    width: 28,
    height: 92,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  heroBar2: {
    width: 28,
    height: 60,
    borderRadius: 14,
    backgroundColor: colors.ink,
  },
  heroPill: {
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  heroPillText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  metaRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  section: { marginTop: 32 },
  list: { gap: 12 },
  listItem: {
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
  itemBody: { flex: 1, height: 80, justifyContent: 'space-between' },
  itemTitle: { ...typography.title, color: colors.textPrimary },
  itemAuthor: { ...typography.caption, color: colors.textSecondary },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemLessons: { ...typography.caption, color: colors.textSecondary },
  itemPct: { ...typography.labelSuccess },
  stickyWrap: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 20,
    gap: 8,
  },
  stickyBtn: {
    height: 54,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  stickyBtnText: { color: colors.textOnDark, fontSize: 16, fontWeight: '700' },
  reportBtn: {
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.cardYellow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportBtnText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
});
