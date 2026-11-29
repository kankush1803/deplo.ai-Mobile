import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { getNotificationsModule } from '@/services/notifications';
import { useAuthStore } from '@/store/useStore';

export function useNotificationSetup() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const tokenRef = useRef(token);
  tokenRef.current = token;

  const handledIdsRef = useRef(new Set());
  const pendingPathRef = useRef(null);

  useEffect(() => {
    if (token && pendingPathRef.current) {
      const target = pendingPathRef.current;
      pendingPathRef.current = null;
      router.push(target);
    }
  }, [token, router]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const Notifications = getNotificationsModule();
    if (!Notifications) return;

    const handleResponse = (response) => {
      if (!response) return;
      const identifier = response?.notification?.request?.identifier;
      if (identifier && handledIdsRef.current.has(identifier)) {
        return;
      }
      if (identifier) {
        handledIdsRef.current.add(identifier);
      }

      const path = response?.notification?.request?.content?.data?.path;
      if (!path) return;

      if (!tokenRef.current) {
        pendingPathRef.current = path;
        return;
      }
      router.push(path);
    };

    Notifications.getLastNotificationResponseAsync?.()
      .then(handleResponse)
      .catch(() => {});

    const sub = Notifications.addNotificationResponseReceivedListener?.(handleResponse);
    return () => {
      sub?.remove?.();
    };
  }, [router]);
}

export const useNotifications = useNotificationSetup;
export default useNotificationSetup;
