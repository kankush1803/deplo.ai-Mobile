import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, GitBranch, ChevronRight } from 'lucide-react-native';
import { useDeployments } from '@/hooks/useDeployments';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

export default function ProjectDeploymentsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: deployments = [], isRefetching, refetch } = useDeployments(id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Deployments</Text>
        <Text style={styles.subtitle}>{deployments.length} deployments found</Text>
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
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/deployments/${item.id}`)}
          >
            <View style={{ flex: 1 }}>
              <View style={styles.topRow}>
                <Text style={styles.sha}>{item.commitSha}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text style={styles.msg} numberOfLines={2}>
                {item.commitMessage}
              </Text>
              <View style={styles.metaRow}>
                <GitBranch size={12} color={colors.textMuted} />
                <Text style={styles.metaText}>
                  {item.branch} • {item.environment} • {item.duration} • {item.createdAt}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, paddingBottom: 8 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  listContent: { padding: 16, gap: 10 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  sha: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  msg: { color: colors.text, fontSize: 14, fontWeight: '500', marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { color: colors.textMuted, fontSize: 12 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 14 },
});
