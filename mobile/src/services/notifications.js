import { Platform } from 'react-native';

let currentPath = '';
let handlerConfigured = false;

export function setCurrentPath(path) {
  currentPath = path || '';
}

export function getCurrentPath() {
  return currentPath;
}

export function getNotificationsModule() {
  if (Platform.OS === 'web') return null;
  try {
    const Notifications = require('expo-notifications');
    if (!handlerConfigured && Notifications?.setNotificationHandler) {
      handlerConfigured = true;
      try {
        Notifications.setNotificationHandler({
          handleNotification: async (notification) => {
            const targetPath = notification?.request?.content?.data?.path;
            if (targetPath && currentPath && targetPath === currentPath) {
              return {
                shouldShowBanner: false,
                shouldShowList: false,
                shouldPlaySound: false,
                shouldSetBadge: false,
              };
            }
            return {
              shouldShowBanner: true,
              shouldShowList: true,
              shouldPlaySound: true,
              shouldSetBadge: false,
            };
          },
        });
      } catch {
        // Ignore handler setup failure on unsupported platforms
      }
    }
    return Notifications;
  } catch {
    return null;
  }
}

// Configure handler on native immediately if available
getNotificationsModule();

export const notificationService = {
  async getPermissionStatus() {
    const Notifications = getNotificationsModule();
    if (!Notifications) {
      return { status: 'denied', canAskAgain: false };
    }
    try {
      const { status, canAskAgain } = await Notifications.getPermissionsAsync();
      return { status, canAskAgain: canAskAgain ?? true };
    } catch {
      return { status: 'denied', canAskAgain: false };
    }
  },

  async requestPermission() {
    const Notifications = getNotificationsModule();
    if (!Notifications) {
      return { granted: false, canAskAgain: false };
    }
    try {
      const { status, canAskAgain } = await Notifications.requestPermissionsAsync();
      return { granted: status === 'granted', canAskAgain: canAskAgain ?? false };
    } catch {
      return { granted: false, canAskAgain: false };
    }
  },

  async registerForPushNotificationsAsync() {
    const Notifications = getNotificationsModule();
    if (!Notifications) {
      return { granted: false, token: null };
    }

    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#1A1A1A',
        });
      }
    } catch {
      // Ignore channel setup errors
    }

    const { granted } = await this.requestPermission();
    if (!granted) {
      return { granted: false, token: null };
    }

    let token = null;
    try {
      const res = await Notifications.getExpoPushTokenAsync();
      token = res?.data ?? null;
    } catch {
      // Remote push tokens are unsupported in Expo Go SDK 53+; local notifications still work
      token = null;
    }

    return { granted: true, token };
  },

  async sendLocalNotification({ title, body, data = {} }) {
    const Notifications = getNotificationsModule();
    if (!Notifications) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
        },
        trigger: null,
      });
    } catch {
      // Ignore scheduling failures
    }
  },
};

export default notificationService;
