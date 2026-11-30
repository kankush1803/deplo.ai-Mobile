import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Switch,
  Pressable,
  ScrollView,
  Alert,
  Linking,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, ShieldCheck, Cloud, LogOut, Send, RefreshCw, Link2 } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { storage } from '@/storage/storage';
import { notificationService } from '@/services/notifications';
import { useAuthStore, useAppStatusStore } from '@/store/useStore';
import {
  useProviderConnections,
  useSyncProviders,
  useDisconnectProvider,
} from '@/hooks/useProviders';
import { colors, radius, typography } from '@/theme/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const permissionRevoked = useAppStatusStore((s) => s.permissionRevoked);
  const setPermissionRevoked = useAppStatusStore((s) => s.setPermissionRevoked);

  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState({
    pushEnabled: true,
    outageAlerts: true,
    buildFailures: true,
  });

  const { data: connections = [] } = useProviderConnections();
  const syncMutation = useSyncProviders();
  const disconnectMutation = useDisconnectProvider();

  const handleDisconnect = (providerId, label) => {
    Alert.alert(
      `Disconnect ${label}?`,
      `Your ${label} token will be removed from the server.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: () => disconnectMutation.mutate(providerId),
        },
      ]
    );
  };

  useEffect(() => {
    storage.getSettings().then((saved) => {
      setSettings(saved);
      setLoaded(true);
    });
  }, []);

  const updateSetting = async (key, value) => {
    const next = await storage.saveSettings({ [key]: value });
    setSettings(next);
  };

  const handlePushToggle = async (value) => {
    if (!value) {
      await updateSetting('pushEnabled', false);
      return;
    }

    const { status, canAskAgain } = await notificationService.getPermissionStatus();
    if (status !== 'granted' && !canAskAgain) {
      Alert.alert(
        'Notifications Disabled',
        'Notifications are turned off in system settings. Open Settings to enable them.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
      await updateSetting('pushEnabled', false);
      return;
    }

    const { granted } = await notificationService.registerForPushNotificationsAsync();
    if (!granted) {
      await updateSetting('pushEnabled', false);
      return;
    }

    setPermissionRevoked(false);
    await updateSetting('pushEnabled', true);
  };

  const handleTestNotification = async () => {
    await notificationService.sendLocalNotification({
      title: 'deplo.ai test',
      body: 'Notifications are working',
      data: { path: '/(tabs)/alerts' },
    });
  };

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

        {permissionRevoked ? (
          <Pressable
            style={styles.revokedBanner}
            onPress={() => Linking.openSettings()}
          >
            <Text style={styles.revokedText}>
              Notifications are turned off in system settings. Tap to open Settings.
            </Text>
          </Pressable>
        ) : null}

        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          {!loaded ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={colors.ink} />
            </View>
          ) : (
            <>
              <View style={styles.row}>
                <View style={styles.rowLeft}>
                  <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
                    <Bell size={18} color={colors.ink} />
                  </View>
                  <Text style={styles.rowText}>Push Notifications</Text>
                </View>
                <Switch
                  value={settings.pushEnabled}
                  onValueChange={handlePushToggle}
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
                  value={settings.outageAlerts}
                  onValueChange={(val) => updateSetting('outageAlerts', val)}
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
                  value={settings.buildFailures}
                  onValueChange={(val) => updateSetting('buildFailures', val)}
                  trackColor={{ false: colors.border, true: colors.ink }}
                />
              </View>
            </>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.testBtn, pressed && { transform: [{ scale: 0.97 }] }]}
          onPress={handleTestNotification}
        >
          <Send size={17} color={colors.ink} />
          <Text style={styles.testBtnText}>Send test notification</Text>
        </Pressable>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>CONNECTED PROVIDERS</Text>
          {connections.length > 0 ? (
            <Pressable
              onPress={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              style={styles.syncAllBtn}
            >
              <RefreshCw size={13} color={colors.ink} />
              <Text style={styles.syncAllText}>
                {syncMutation.isPending ? 'Syncing...' : 'Sync Now'}
              </Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.card}>
          {[
            { id: 'vercel', label: 'Vercel' },
            { id: 'github', label: 'GitHub' },
          ].map((item, idx) => {
            const conn = connections.find((c) => c.provider === item.id);
            const isAuthErr = conn?.status === 'auth_error';
            const isRateLimit = conn?.status === 'rate_limited';
            return (
              <React.Fragment key={item.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowText}>{item.label}</Text>
                    {conn ? (
                      <Text style={styles.providerMeta} numberOfLines={1}>
                        {conn.accountName ? `@${conn.accountName}` : 'Connected'}
                        {conn.lastSyncedAt
                          ? ` • ${new Date(conn.lastSyncedAt).toLocaleTimeString()}`
                          : ''}
                      </Text>
                    ) : (
                      <Text style={styles.providerMeta}>Not connected</Text>
                    )}
                  </View>
                  {conn ? (
                    <View style={styles.providerActions}>
                      <View
                        style={[
                          styles.connectedPill,
                          isAuthErr && { backgroundColor: '#FEE2E2' },
                          isRateLimit && { backgroundColor: colors.cardYellow },
                        ]}
                      >
                        <Text
                          style={[
                            styles.connectedText,
                            isAuthErr && { color: colors.danger },
                            isRateLimit && { color: colors.ink },
                          ]}
                        >
                          {isAuthErr ? 'Auth Error' : isRateLimit ? 'Rate Limited' : 'Connected'}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleDisconnect(item.id, item.label)}
                        style={styles.disconnectBtn}
                      >
                        <Text style={styles.disconnectText}>Remove</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() =>
                        router.push({ pathname: '/providers/connect', params: { provider: item.id } })
                      }
                      style={styles.connectPill}
                    >
                      <Link2 size={13} color={colors.textOnDark} />
                      <Text style={styles.connectPillText}>Connect</Text>
                    </Pressable>
                  )}
                </View>
              </React.Fragment>
            );
          })}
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
    marginBottom: 20,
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
  revokedBanner: {
    backgroundColor: colors.dangerDim,
    padding: 14,
    borderRadius: radius.md,
    marginBottom: 20,
  },
  revokedText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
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
    marginBottom: 20,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  syncAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  syncAllText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  providerMeta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  providerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  disconnectBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  disconnectText: { fontSize: 12, fontWeight: '600', color: colors.danger },
  connectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  connectPillText: { color: colors.textOnDark, fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  testBtn: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.cardYellow,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  testBtnText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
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
