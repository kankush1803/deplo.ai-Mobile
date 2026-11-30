import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useConnectProvider } from '@/hooks/useProviders';
import CircularIconButton from '@/components/ui/CircularIconButton';
import { colors, radius, typography } from '@/theme/theme';

const PROVIDERS = [
  {
    id: 'vercel',
    label: 'Vercel',
    hint: 'Create a token in Vercel Dashboard → Account Settings → Tokens.',
    placeholder: 'Paste your Vercel Personal Access Token',
  },
  {
    id: 'github',
    label: 'GitHub',
    hint: 'Create a Personal Access Token (classic or fine-grained) with repo & read:user scopes.',
    placeholder: 'ghp_... or github_pat_...',
  },
];

export default function ConnectProviderScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const initialProvider = params.provider === 'github' ? 'github' : 'vercel';

  const [provider, setProvider] = useState(initialProvider);
  const [token, setToken] = useState('');
  const [teamId, setTeamId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const connectMutation = useConnectProvider();
  const activeMeta = PROVIDERS.find((p) => p.id === provider) || PROVIDERS[0];

  const handleConnect = async () => {
    const trimmed = token.trim();
    if (!trimmed) {
      setErrorMsg('Please paste a valid access token.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await connectMutation.mutateAsync({
        provider,
        token: trimmed,
        teamId: provider === 'vercel' && teamId.trim() ? teamId.trim() : undefined,
      });
      const syncedProjects = res?.sync?.syncedProjects ?? 0;
      const syncedDeployments = res?.sync?.syncedDeployments ?? 0;
      setSuccessMsg(
        `Connected ${activeMeta.label}! Synced ${syncedProjects} projects and ${syncedDeployments} deployments.`
      );
      setToken('');
      setTimeout(() => {
        router.back();
      }, 900);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Could not verify token. Please check it and try again.';
      setErrorMsg(msg);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <CircularIconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />

        <Text style={styles.title}>Connect Provider</Text>
        <Text style={styles.subtitle}>
          Link your account to sync live projects, deployments, and build logs.
        </Text>

        {/* Provider Selector */}
        <View style={styles.tabRow}>
          {PROVIDERS.map((p) => {
            const active = provider === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => {
                  setProvider(p.id);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.card}>
          <View style={styles.hintBox}>
            <KeyRound size={18} color={colors.ink} />
            <Text style={styles.hintText}>{activeMeta.hint}</Text>
          </View>

          <Text style={styles.fieldLabel}>Access Token</Text>
          <TextInput
            style={styles.input}
            value={token}
            onChangeText={setToken}
            placeholder={activeMeta.placeholder}
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          {provider === 'vercel' ? (
            <>
              <Text style={styles.fieldLabel}>Team ID (Optional)</Text>
              <TextInput
                style={styles.input}
                value={teamId}
                onChangeText={setTeamId}
                placeholder="team_... (leave blank for personal account)"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </>
          ) : null}

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <AlertCircle size={16} color={colors.danger} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {successMsg ? (
            <View style={styles.successBanner}>
              <CheckCircle2 size={16} color={colors.success} />
              <Text style={styles.successText}>{successMsg}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleConnect}
            disabled={connectMutation.isPending}
            style={({ pressed }) => [
              styles.submitBtn,
              connectMutation.isPending && { opacity: 0.65 },
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
          >
            {connectMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <Text style={styles.submitText}>Verify & Connect {activeMeta.label}</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 6, marginBottom: 20 },
  tabRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  tabPill: {
    flex: 1,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabPillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  tabText: { ...typography.bodyBold, color: colors.ink },
  tabTextActive: { color: colors.textOnDark },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: 20,
    gap: 12,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: radius.md,
  },
  hintText: { ...typography.caption, color: colors.ink, flex: 1, lineHeight: 18 },
  fieldLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', marginTop: 4 },
  input: {
    height: 48,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.ink,
    fontSize: 14,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: radius.md,
  },
  errorText: { ...typography.caption, color: colors.danger, flex: 1 },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#DCFCE7',
    padding: 12,
    borderRadius: radius.md,
  },
  successText: { ...typography.caption, color: colors.success, flex: 1 },
  submitBtn: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: { ...typography.bodyBold, color: colors.textOnDark },
});
