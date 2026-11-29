import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Rocket, Activity, BellRing, Terminal } from 'lucide-react-native';
import { colors } from '@/theme/theme';

const FEATURES = [
  {
    icon: Rocket,
    color: colors.primary,
    title: 'Real-time Deployments',
    desc: 'Track builds across Vercel, Railway, and Fly.io from your pocket.',
  },
  {
    icon: Activity,
    color: colors.success,
    title: 'Uptime & Latency Checks',
    desc: 'Monitor p95 response times and endpoint health 24/7.',
  },
  {
    icon: BellRing,
    color: colors.warning,
    title: 'Instant Outage Alerts',
    desc: 'Get notified immediately when builds fail or latency spikes.',
  },
  {
    icon: Terminal,
    color: colors.purple,
    title: 'Live Build Logs',
    desc: 'Inspect stdout/stderr logs and trigger rollbacks in one tap.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>deplo.ai Mobile</Text>
        </View>
        <Text style={styles.title}>Ship with confidence, monitor anywhere.</Text>
        <Text style={styles.subtitle}>
          Your command center for deployments, uptime checks, logs, and incident alerts.
        </Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <View key={item.title} style={styles.featureRow}>
              <View style={[styles.iconBox, { backgroundColor: `${item.color}20` }]}>
                <Icon size={20} color={item.color} />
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
        <Pressable style={styles.primaryBtn} onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.primaryBtnText}>Sign In</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={() => router.push('/(auth)/signup')}>
          <Text style={styles.secondaryBtnText}>Create Account</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  hero: {
    marginTop: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  features: {
    gap: 14,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  featureDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  actions: {
    gap: 10,
    marginBottom: 8,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#090d16',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  secondaryBtnText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
