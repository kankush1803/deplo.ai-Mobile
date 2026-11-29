import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Terminal, RotateCw, GitBranch, Clock, User } from 'lucide-react-native';
import { useDeployments, useRetryDeployment } from '@/hooks/useDeployments';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors } from '@/theme/theme';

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
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.topRow}>
            <Text style={styles.title}>{deployment.projectName}</Text>
            <StatusBadge status={deployment.status} />
          </View>
          <Text style={styles.commitMsg}>{deployment.commitMessage}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <GitBranch size={16} color={colors.textMuted} />
            <Text style={styles.label}>Branch / Commit</Text>
            <Text style={styles.val}>
              {deployment.branch} ({deployment.commitSha})
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <User size={16} color={colors.textMuted} />
            <Text style={styles.label}>Triggered by</Text>
            <Text style={styles.val}>{deployment.author}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Clock size={16} color={colors.textMuted} />
            <Text style={styles.label}>Duration</Text>
            <Text style={styles.val}>
              {deployment.duration} • {deployment.createdAt}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => router.push(`/deployments/${deployment.id}/logs`)}
          >
            <Terminal size={18} color="#090d16" />
            <Text style={styles.primaryBtnText}>View Build Logs</Text>
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={handleRedeploy}>
            <RotateCw size={18} color={colors.text} />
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
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  notFound: { color: colors.text, padding: 24 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  header: { marginBottom: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  commitMsg: { color: colors.textSecondary, fontSize: 15, marginTop: 8, lineHeight: 22 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 22,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  label: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  val: { color: colors.text, fontSize: 13, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  actions: { gap: 10 },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#090d16', fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnText: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
