import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

export function useNotifications({ onNotificationTap }) {
  const [granted, setGranted] = useState(false);
  const callbackRef = useRef(onNotificationTap);
  callbackRef.current = onNotificationTap;

  useEffect(() => {
    if (Platform.OS === 'web') {
      setGranted(false);
      return;
    }

    let Notifications;
    try {
      Notifications = require('expo-notifications');
    } catch {
      setGranted(false);
      return;
    }

    if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') {
      setGranted(false);
      return;
    }

    Notifications.getPermissionsAsync()
      .then(({ status }) => setGranted(status === 'granted'))
      .catch(() => setGranted(false));

    try {
      Notifications.getLastNotificationResponseAsync()
        .then((response) => {
          const data = response?.notification?.request?.content?.data;
          if (data && callbackRef.current) {
            callbackRef.current(data);
          }
        })
        .catch(() => {});
    } catch {
      // Ignore
    }

    let sub1, sub2;
    try {
      sub1 = Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response?.notification?.request?.content?.data;
        if (data && callbackRef.current) {
          callbackRef.current(data);
        }
      });
      sub2 = Notifications.addNotificationReceivedListener(() => {});
    } catch {
      // Listeners not available
    }

    return () => {
      try { sub1?.remove(); } catch {}
      try { sub2?.remove(); } catch {}
    };
  }, []);

  return { granted };
}

export default useNotifications;
