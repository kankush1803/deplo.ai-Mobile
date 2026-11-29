import React from 'react';
import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Home, FolderGit2, Bell, Settings } from 'lucide-react-native';
import { useAlertsStore } from '@/store/useStore';
import { colors, radius } from '@/theme/theme';

const TAB_ICONS = {
  index: Home,
  projects: FolderGit2,
  alerts: Bell,
  settings: Settings,
};

export default function FloatingBottomNav({ state, navigation }) {
  const router = useRouter();
  const openAlertsCount = useAlertsStore(
    (s) => s.alerts.filter((a) => a.status === 'open').length
  );

  const routes = state?.routes || [];

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.pill}>
        {routes.map((route, index) => {
          const isFocused = state?.index === index;
          const Icon = TAB_ICONS[route.name] || Home;

          const onPress = () => {
            if (navigation && typeof navigation.navigate === 'function') {
              const event = navigation.emit?.({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event?.defaultPrevented) {
                navigation.navigate(route.name);
              }
            } else {
              const target = route.name === 'index' ? '/(tabs)' : `/(tabs)/${route.name}`;
              router.navigate(target);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={route.name}
              style={({ pressed }) => [
                styles.itemCircle,
                isFocused ? styles.itemActive : styles.itemInactive,
                pressed && { transform: [{ scale: 0.94 }] },
              ]}
            >
              <Icon
                size={24}
                color={isFocused ? colors.textOnDark : colors.ink}
                strokeWidth={1.75}
              />
              {route.name === 'alerts' && openAlertsCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{openAlertsCount}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
  },
  pill: {
    width: 310,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.overlayGlass,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    ...(Platform.OS === 'web'
      ? { backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }
      : {}),
  },
  itemCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  itemActive: {
    backgroundColor: colors.ink,
  },
  itemInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
