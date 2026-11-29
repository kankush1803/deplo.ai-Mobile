import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Rocket, Activity, BellRing, Terminal } from 'lucide-react-native';
import { colors, radius, typography } from '@/theme/theme';

const FEATURES = [
  {
    icon: Rocket,
    bg: colors.cardYellow,
    title: 'Real-time Deployments',
    desc: 'Track builds across Vercel, Railway, and Fly.io.',
  },
  {
    icon: Activity,
    bg: colors.chipGreen,
    title: 'Uptime & Latency Checks',
    desc: 'Monitor global response times and health 24/7.',
  },
  {
    icon: BellRing,
    bg: colors.chipPink,
    title: 'Instant Outage Alerts',
    desc: 'Get notified immediately when builds fail or spike.',
  },
  {
    icon: Terminal,
    bg: colors.chipBlue,
    title: 'Live Build Logs',
    desc: 'Inspect logs and trigger rollbacks in one tap.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>deplo.ai Mobile</Text>
          </View>
          <Text style={styles.title}>Monitor & Ship Now!</Text>
          <Text style={styles.subtitle}>
            Your calm, clear command center for deployments, uptime checks, and outage alerts.
          </Text>
        </View>

        <View style={styles.features}>
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <View key={item.title} style={[styles.featureRow, { backgroundColor: item.bg }]}>
                <View style={styles.iconBox}>
                  <Icon size={22} color={colors.ink} strokeWidth={1.75} />
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>{item.title}</Text>
                  <Text style={styles.featureDesc}>{item.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={() => router.push('/(auth)/signup')}
          >
            <Text style={styles.secondaryBtnText}>Create Account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
    gap: 24,
  },
  hero: { marginTop: 8 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 14,
  },
  badgeText: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  title: { ...typography.display, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 10 },
  features: { gap: 12 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: radius.md,
    gap: 14,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: { flex: 1 },
  featureTitle: { ...typography.title, color: colors.ink },
  featureDesc: { ...typography.caption, color: colors.textPrimary, marginTop: 2 },
  actions: { gap: 12, marginBottom: 8 },
  primaryBtn: {
    height: 56,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.textOnDark, fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    height: 56,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: { color: colors.ink, fontSize: 16, fontWeight: '600' },
});
