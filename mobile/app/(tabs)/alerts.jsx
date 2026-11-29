import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, MoreHorizontal, ChevronLeft, ChevronRight, BookOpen, Check, RotateCcw } from 'lucide-react-native';
import { useAlertsStore } from '@/store/useStore';
import { useProjects } from '@/hooks/useProjects';
import CircularIconButton from '@/components/ui/CircularIconButton';
import SectionHeader from '@/components/ui/SectionHeader';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

const WEEK_DAYS = [
  { wd: 'Su', num: 23 },
  { wd: 'Mo', num: 24 },
  { wd: 'Tu', num: 25 },
  { wd: 'We', num: 26 },
  { wd: 'Th', num: 27 },
  { wd: 'Fr', num: 28 },
  { wd: 'Sa', num: 29 },
];

export default function AlertsProgressScreen() {
  const router = useRouter();
  const alerts = useAlertsStore((s) => s.alerts);
  const resolveAlert = useAlertsStore((s) => s.resolveAlert);
  const reopenAlert = useAlertsStore((s) => s.reopenAlert);
  const { data: projects = [] } = useProjects();
  const [selectedDay, setSelectedDay] = useState(29);
  const [tab, setTab] = useState('all');

  const filteredAlerts = alerts.filter((a) => (tab === 'all' ? true : a.status === tab));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Lavender Top Header */}
        <View style={styles.lavenderHeader}>
          <View style={styles.topActions}>
            <CircularIconButton
              icon={ArrowLeft}
              onPress={() => router.push('/(tabs)')}
              onLavender
              accessibilityLabel="Back"
            />
            <Text style={styles.headerTitle}>Schedule & Alerts</Text>
            <CircularIconButton
              icon={MoreHorizontal}
              onPress={() => setTab(tab === 'all' ? 'open' : 'all')}
              onLavender
              accessibilityLabel="More options"
            />
          </View>
        </View>

        {/* Overlapping Sheet */}
        <View style={styles.sheet}>
          {/* Month Switcher */}
          <View style={styles.monthRow}>
            <Pressable hitSlop={8}>
              <ChevronLeft size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.monthTitle}>November 2026</Text>
            <Pressable hitSlop={8}>
              <ChevronRight size={20} color={colors.ink} />
            </Pressable>
          </View>

          {/* Week Calendar Strip */}
          <View style={styles.weekRow}>
            {WEEK_DAYS.map((day) => {
              const selected = selectedDay === day.num;
              return (
                <Pressable
                  key={day.num}
                  onPress={() => setSelectedDay(day.num)}
                  style={[styles.dayCol, selected && styles.dayColSelected]}
                >
                  <Text style={[styles.weekdayText, selected && styles.dayTextSelected]}>
                    {day.wd}
                  </Text>
                  <Text style={[styles.dayNumText, selected && styles.dayTextSelected]}>
                    {day.num}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.divider} />

          {/* Your Progress / Uptime Carousel */}
          <View style={styles.sectionPad}>
            <SectionHeader
              title="Service Uptime"
              actionLabel="See all"
              onAction={() => router.push('/(tabs)/projects')}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {projects.slice(0, 3).map((proj, idx) => {
              const isLav = idx % 2 === 0;
              const pct = Math.round(proj.uptime);
              return (
                <Pressable
                  key={proj.id}
                  onPress={() => router.push(`/projects/${proj.id}/monitoring`)}
                  style={[
                    styles.progressCard,
                    { backgroundColor: isLav ? colors.cardLavender : colors.cardBlue },
                  ]}
                >
                  <View style={styles.progressTop}>
                    <View style={styles.progressIconCircle}>
                      <BookOpen size={24} color={colors.ink} strokeWidth={1.75} />
                    </View>
                    <MoreHorizontal size={22} color={colors.ink} />
                  </View>

                  <Text style={styles.progressTitle} numberOfLines={2}>
                    {proj.name}
                  </Text>

                  <View>
                    <View style={styles.track}>
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${pct}%`,
                            backgroundColor: isLav ? colors.primaryDark : '#1D8AC0',
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.progressFooter}>
                      <Text style={styles.progressLabel}>Uptime</Text>
                      <Text style={styles.progressPct}>{proj.uptime}%</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Alerts List */}
          <View style={[styles.sectionPad, { marginTop: 28 }]}>
            <SectionHeader
              title="Incident Alerts"
              actionLabel={tab === 'all' ? 'Open only' : 'Show all'}
              onAction={() => setTab(tab === 'all' ? 'open' : 'all')}
            />

            <Pressable
              onPress={() => router.push('/incidents/new')}
              style={({ pressed }) => [
                styles.reportBtn,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={styles.reportBtnText}>Report Incident</Text>
            </Pressable>

            <View style={{ gap: 12 }}>
              {filteredAlerts.map((item) => (
                <View key={item.id} style={styles.alertRow}>
                  <View style={styles.alertTop}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <StatusBadge status={item.severity} />
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={styles.alertTime}>{item.createdAt}</Text>
                  </View>
                  <Text style={styles.alertTitle}>{item.title}</Text>
                  <Text style={styles.alertMsg}>{item.message}</Text>
                  <View style={styles.alertActions}>
                    <Pressable
                      onPress={() => router.push(`/projects/${item.projectId}`)}
                      style={styles.projectPill}
                    >
                      <Text style={styles.projectPillText}>{item.projectName}</Text>
                    </Pressable>
                    {item.status === 'open' ? (
                      <Pressable
                        onPress={() => resolveAlert(item.id)}
                        style={styles.resolvePill}
                      >
                        <Check size={14} color={colors.success} />
                        <Text style={styles.resolveText}>Resolve</Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => reopenAlert(item.id)}
                        style={styles.projectPill}
                      >
                        <RotateCcw size={14} color={colors.textSecondary} />
                        <Text style={styles.projectPillText}>Reopen</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  scroll: { flex: 1, backgroundColor: colors.surfaceMuted },
  lavenderHeader: {
    height: 120,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { ...typography.title, color: colors.ink, fontSize: 18 },
  sheet: {
    marginTop: -28,
    backgroundColor: colors.surfaceMuted,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: 24,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginBottom: 20,
  },
  monthTitle: { fontSize: 20, fontWeight: '600', color: colors.ink },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  dayCol: {
    width: 44,
    height: 92,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  dayColSelected: {
    backgroundColor: colors.ink,
    width: 52,
    height: 104,
  },
  weekdayText: { fontSize: 14, fontWeight: '500', color: colors.textSecondary },
  dayNumText: { fontSize: 17, fontWeight: '600', color: colors.ink },
  dayTextSelected: { color: colors.textOnDark },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: 24,
    marginBottom: 24,
  },
  sectionPad: { paddingHorizontal: 24 },
  carousel: { paddingHorizontal: 24, gap: 16 },
  progressCard: {
    width: 272,
    height: 224,
    borderRadius: radius.lg,
    padding: 20,
    justifyContent: 'space-between',
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressTitle: { ...typography.title, fontSize: 18, color: colors.ink },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
    marginBottom: 8,
  },
  fill: { height: 6, borderRadius: 3 },
  progressFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { ...typography.caption, color: colors.textPrimary },
  progressPct: { ...typography.caption, fontWeight: '700', color: colors.ink },
  alertRow: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  alertTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  alertTime: { ...typography.caption, color: colors.textMuted },
  alertTitle: { ...typography.title, color: colors.ink, marginBottom: 4 },
  alertMsg: { ...typography.caption, color: colors.textSecondary, lineHeight: 19, marginBottom: 12 },
  alertActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  projectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  projectPillText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  resolvePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.chipGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  resolveText: { fontSize: 12, fontWeight: '700', color: colors.success },
  reportBtn: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  reportBtnText: { color: colors.textOnDark, fontSize: 15, fontWeight: '700' },
});
