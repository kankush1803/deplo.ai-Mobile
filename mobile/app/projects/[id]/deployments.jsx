import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Rocket, ChevronRight } from 'lucide-react-native';
import { useDeployments } from '@/hooks/useDeployments';
import CircularIconButton from '@/components/ui/CircularIconButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

export default function ProjectDeploymentsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: deployments = [], isRefetching, refetch } = useDeployments(id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />
        <Text style={styles.title}>Deployments</Text>
        <Text style={styles.subtitle}>{deployments.length} builds recorded</Text>
      </View>

      <FlatList
        data={deployments}
        keyExtractor={(item) => item.id}
        refreshing={isRefetching}
        onRefresh={refetch}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No deployments for this project yet.</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const thumbBg = [colors.cardYellow, colors.primaryLight, colors.cardBlue][index % 3];
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#F0EFF4' }]}
              onPress={() => router.push(`/deployments/${item.id}`)}
            >
              <View style={[styles.thumb, { backgroundColor: thumbBg }]}>
                <Rocket size={24} color={colors.ink} strokeWidth={1.75} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.topRow}>
                  <Text style={styles.sha}>{item.commitSha}</Text>
                  <StatusBadge status={item.status} />
                </View>
                <Text style={styles.msg} numberOfLines={1}>
                  {item.commitMessage}
                </Text>
                <Text style={styles.metaText}>
                  {item.branch || 'main'} • {item.duration || '—'} • {item.createdAtFormatted || '—'}
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  listContent: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 32, gap: 12 },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sha: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
  msg: { ...typography.title, color: colors.ink, marginBottom: 4 },
  metaText: { ...typography.caption, color: colors.textSecondary },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
