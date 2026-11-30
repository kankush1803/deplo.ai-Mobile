import React, { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from '@/query/queryClient';
import { paperTheme, colors } from '@/theme/theme';
import { useNotificationSetup } from '@/hooks/useNotifications';
import { useDeploymentWatcher } from '@/hooks/useDeploymentWatcher';
import { useNetwork } from '@/hooks/useNetwork';
import { notificationService, setCurrentPath } from '@/services/notifications';
import { storage } from '@/storage/storage';
import { useAuthStore, useAppStatusStore } from '@/store/useStore';
import OfflineBanner from '@/components/ui/OfflineBanner';
import NotificationToast from '@/components/ui/NotificationToast';

function AppEffects() {
  const pathname = usePathname();
  const token = useAuthStore((s) => s.token);
  const setPermissionRevoked = useAppStatusStore((s) => s.setPermissionRevoked);
  const isOnline = useNetwork();

  const appStateRef = useRef(AppState.currentState);
  const wasOfflineRef = useRef(false);

  useNotificationSetup();
  useDeploymentWatcher(!!token);

  useEffect(() => {
    setCurrentPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
    } else if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      queryClient.invalidateQueries();
    }
  }, [isOnline]);

  useEffect(() => {
    const checkRevokedPermission = async () => {
      if (Platform.OS === 'web') return;
      try {
        const [{ status }, settings] = await Promise.all([
          notificationService.getPermissionStatus(),
          storage.getSettings(),
        ]);
        if (status !== 'granted' && settings.pushEnabled) {
          await storage.saveSettings({ pushEnabled: false });
          setPermissionRevoked(true);
        } else if (status === 'granted') {
          setPermissionRevoked(false);
        }
      } catch {
        // Ignore permission check failures
      }
    };

    checkRevokedPermission();

    const sub = AppState.addEventListener('change', (nextState) => {
      if (appStateRef.current.match(/inactive|background/) && nextState === 'active') {
        queryClient.invalidateQueries();
        checkRevokedPermission();
      }
      appStateRef.current = nextState;
    });
    return () => sub.remove();
  }, [setPermissionRevoked]);

  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={paperTheme}>
          <StatusBar style="dark" backgroundColor={colors.background} />
          <AppEffects />
          <OfflineBanner />
          <NotificationToast />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="projects/[id]/index" />
            <Stack.Screen name="projects/[id]/deployments" />
            <Stack.Screen name="projects/[id]/monitoring" />
            <Stack.Screen name="deployments/[id]/index" />
            <Stack.Screen name="deployments/[id]/logs" />
            <Stack.Screen name="providers/connect" />
            <Stack.Screen name="incidents/new" />
            <Stack.Screen name="incidents/[id]" />
          </Stack>
        </PaperProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
