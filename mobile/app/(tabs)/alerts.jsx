import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, RotateCcw } from 'lucide-react-native';
import { useAlertsStore } from '@/store/useStore';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

export default function AlertsScreen() {
  const router = useRouter();
  const alerts = useAlertsStore((s) => s.alerts);
  const resolveAlert = useAlertsStore((s) => s.resolveAlert);
  const reopenAlert = useAlertsStore((s) => s.reopenAlert);
  const [tab, setTab] = useState('all');

  const filtered = alerts.filter((a) => (tab === 'all' ? true : a.status === tab));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Alerts & Incidents</Text>
        <Text style={styles.subtitle}>Real-time outage and build notifications</Text>

        <View style={styles.tabs}>
          {['all', 'open', 'resolved'].map((t) => {
            const active = tab === t;
            return (
              <Pressable
                key={t}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No {tab === 'all' ? '' : tab} alerts right now.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.badges}>
                <StatusBadge status={item.severity} />
                <StatusBadge status={item.status} />
              </View>
              <Text style={styles.time}>{item.createdAt}</Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMsg}>{item.message}</Text>

            <View style={styles.cardActions}>
              <Pressable
                style={styles.projectBtn}
                onPress={() => router.push(`/projects/${item.projectId}`)}
              >
                <Text style={styles.projectBtnText}>{item.projectName}</Text>
              </Pressable>

              {item.status === 'open' ? (
                <Pressable style={styles.resolveBtn} onPress={() => resolveAlert(item.id)}>
                  <Check size={14} color={colors.success} />
                  <Text style={styles.resolveText}>Resolve</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.reopenBtn} onPress={() => reopenAlert(item.id)}>
                  <RotateCcw size={14} color={colors.textSecondary} />
                  <Text style={styles.reopenText}>Reopen</Text>
                </Pressable>
              )}
            </View>
          </View>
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
  tabs: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtnActive: { backgroundColor: colors.primaryDim, borderColor: colors.primary },
  tabText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: colors.primary },
  listContent: { padding: 16, gap: 12 },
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
    alignItems: 'center',
    marginBottom: 10,
  },
  badges: { flexDirection: 'row', gap: 6 },
  time: { color: colors.textMuted, fontSize: 12 },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  cardMsg: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  projectBtn: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  projectBtnText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  resolveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.successDim,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resolveText: { color: colors.success, fontSize: 12, fontWeight: '700' },
  reopenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  reopenText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 14 },
});
