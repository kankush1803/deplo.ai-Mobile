import { useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationService } from '@/services/notifications';
import { useAuthStore } from '@/store/useStore';

export function useNotifications({ onNotificationTap }) {
  const [token, setToken] = useState(null);
  const [granted, setGranted] = useState(null);

  useEffect(() => {
    const register = async () => {
      const t = await notificationService.registerForPushNotificationsAsync();
      setToken(t);
      setGranted(t !== null);
    };
    register();
  }, []);

  useEffect(() => {
    const sub1 = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data) {
        onNotificationTap(data);
      }
    });
    const sub2 = Notifications.addNotificationReceivedListener(() => {});
    return () => {
      sub1.remove();
      sub2.remove();
    };
  }, [onNotificationTap]);

  return { token, granted };
}

export default useNotifications;
