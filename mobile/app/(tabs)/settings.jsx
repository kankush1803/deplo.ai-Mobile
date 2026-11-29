import React, { useState } from 'react';
import { View, Text, Switch, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, ShieldCheck, Cloud, LogOut } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';
import { colors, radius, typography } from '@/theme/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [outageAlerts, setOutageAlerts] = useState(true);
  const [buildFailures, setBuildFailures] = useState(true);

  const handleLogout = async () => {
    await secureStore.deleteToken();
    clearAuth();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'Ankush').slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{user?.name || 'Ankush Kumar'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'ankush@deplo.ai'}</Text>
          </View>
          <View style={styles.proPill}>
            <Text style={styles.proPillText}>Pro</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
                <Bell size={18} color={colors.ink} />
              </View>
              <Text style={styles.rowText}>Push Notifications</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: colors.border, true: colors.ink }}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.chipPink }]}>
                <ShieldCheck size={18} color={colors.ink} />
              </View>
              <Text style={styles.rowText}>Outage Alerts</Text>
            </View>
            <Switch
              value={outageAlerts}
              onValueChange={setOutageAlerts}
              trackColor={{ false: colors.border, true: colors.ink }}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.cardYellow }]}>
                <Cloud size={18} color={colors.ink} />
              </View>
              <Text style={styles.rowText}>Failed Build Alerts</Text>
            </View>
            <Switch
              value={buildFailures}
              onValueChange={setBuildFailures}
              trackColor={{ false: colors.border, true: colors.ink }}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>CONNECTED PROVIDERS</Text>
        <View style={styles.card}>
          {['Vercel', 'Railway', 'Fly.io'].map((provider, idx) => (
            <React.Fragment key={provider}>
              {idx > 0 ? <View style={styles.divider} /> : null}
              <View style={styles.row}>
                <Text style={styles.rowText}>{provider}</Text>
                <View style={styles.connectedPill}>
                  <Text style={styles.connectedText}>Connected</Text>
                </View>
              </View>
            </React.Fragment>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [styles.logoutBtn, pressed && { transform: [{ scale: 0.97 }] }]}
          onPress={handleLogout}
        >
          <LogOut size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 120 },
  title: { ...typography.h1, color: colors.ink, marginBottom: 20 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardLavender,
    padding: 18,
    borderRadius: radius.lg,
    gap: 14,
    marginBottom: 28,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.avatarLime,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: colors.ink },
  profileName: { ...typography.title, fontSize: 18, color: colors.ink },
  profileEmail: { ...typography.caption, color: colors.textPrimary, marginTop: 2 },
  proPill: {
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  proPillText: { color: colors.textOnDark, fontSize: 12, fontWeight: '700' },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowText: { ...typography.body, color: colors.ink },
  connectedPill: {
    backgroundColor: colors.chipGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  connectedText: { color: colors.success, fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  logoutBtn: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.dangerDim,
    borderRadius: radius.pill,
  },
  logoutText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
});
