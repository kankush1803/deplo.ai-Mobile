import React, { useState } from 'react';
import { View, Text, Switch, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Bell, ShieldCheck, LogOut, Cloud } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';
import { colors } from '@/theme/theme';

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
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <User size={24} color={colors.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Ankush Kumar'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'ankush@deplo.ai'}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Bell size={18} color={colors.primary} />
              <Text style={styles.rowText}>Push Notifications</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: colors.borderLight, true: colors.primary }}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <ShieldCheck size={18} color={colors.danger} />
              <Text style={styles.rowText}>Outage & Downtime Alerts</Text>
            </View>
            <Switch
              value={outageAlerts}
              onValueChange={setOutageAlerts}
              trackColor={{ false: colors.borderLight, true: colors.primary }}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Cloud size={18} color={colors.warning} />
              <Text style={styles.rowText}>Failed Build Alerts</Text>
            </View>
            <Switch
              value={buildFailures}
              onValueChange={setBuildFailures}
              trackColor={{ false: colors.borderLight, true: colors.primary }}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>CONNECTED PROVIDERS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowText}>Vercel</Text>
            <Text style={styles.connectedText}>Connected</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowText}>Railway</Text>
            <Text style={styles.connectedText}>Connected</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowText}>Fly.io</Text>
            <Text style={styles.connectedText}>Connected</Text>
          </View>
        </View>

        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: 16 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
    marginBottom: 24,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primaryDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: { flex: 1 },
  profileName: { color: colors.text, fontSize: 17, fontWeight: '700' },
  profileEmail: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowText: { color: colors.text, fontSize: 15, fontWeight: '500' },
  connectedText: { color: colors.success, fontSize: 13, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.dangerDim,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutText: { color: colors.danger, fontSize: 15, fontWeight: '700' },
});
