import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Terminal, RotateCw, GitBranch, Clock, User } from 'lucide-react-native';
import { useDeployments, useRetryDeployment } from '@/hooks/useDeployments';
import CircularIconButton from '@/components/ui/CircularIconButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

export default function DeploymentDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: deployments = [] } = useDeployments();
  const retryMutation = useRetryDeployment();
  const [redeployed, setRedeployed] = useState(false);

  const deployment = deployments.find((d) => d.id === id) || deployments[0];

  if (!deployment) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.notFound}>Deployment not found</Text>
      </SafeAreaView>
    );
  }

  const handleRedeploy = async () => {
    await retryMutation.mutateAsync({
      projectId: deployment.projectId,
      deploymentId: deployment.id,
    });
    setRedeployed(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />

        <View style={styles.header}>
          <View style={styles.topRow}>
            <Text style={styles.title}>{deployment.projectName}</Text>
            <StatusBadge status={deployment.status} />
          </View>
          <Text style={styles.commitMsg}>{deployment.commitMessage}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <GitBranch size={18} color={colors.ink} />
            <Text style={styles.label}>Branch / Commit</Text>
            <Text style={styles.val}>
              {deployment.branch} ({deployment.commitSha})
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <User size={18} color={colors.ink} />
            <Text style={styles.label}>Triggered by</Text>
            <Text style={styles.val}>{deployment.author}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Clock size={18} color={colors.ink} />
            <Text style={styles.label}>Duration</Text>
            <Text style={styles.val}>
              {deployment.duration} • {deployment.createdAt}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={() => router.push(`/deployments/${deployment.id}/logs`)}
          >
            <Terminal size={18} color={colors.textOnDark} />
            <Text style={styles.primaryBtnText}>View Build Logs</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={handleRedeploy}
          >
            <RotateCw size={18} color={colors.ink} />
            <Text style={styles.secondaryBtnText}>
              {redeployed ? 'Redeploy Queued!' : 'Trigger Redeploy'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  notFound: { color: colors.ink, padding: 24 },
  header: { marginTop: 20, marginBottom: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.h1, color: colors.ink, flex: 1, marginRight: 8 },
  commitMsg: { ...typography.body, color: colors.textSecondary, marginTop: 8 },
  card: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  label: { ...typography.body, color: colors.textSecondary, flex: 1 },
  val: { ...typography.body, color: colors.ink, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.divider, marginHorizontal: 20 },
  actions: { gap: 12 },
  primaryBtn: {
    height: 56,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: { color: colors.textOnDark, fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    height: 56,
    backgroundColor: colors.cardYellow,
    borderRadius: radius.pill,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
});
