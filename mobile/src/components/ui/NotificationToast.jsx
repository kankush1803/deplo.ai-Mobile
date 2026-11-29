import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, X } from 'lucide-react-native';
import { useNotificationBannerStore } from '@/store/useStore';
import { colors, radius, typography } from '@/theme/theme';

export default function NotificationToast() {
  const router = useRouter();
  const banner = useNotificationBannerStore((s) => s.banner);
  const hideBanner = useNotificationBannerStore((s) => s.hideBanner);

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => hideBanner(), 5000);
    return () => clearTimeout(timer);
  }, [banner, hideBanner]);

  if (!banner) return null;

  const handlePress = () => {
    const path = banner.data?.path;
    hideBanner();
    if (path) {
      router.push(path);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.wrapper} pointerEvents="box-none">
      <Pressable style={styles.toast} onPress={handlePress}>
        <View style={styles.iconWrap}>
          <Bell size={18} color={colors.ink} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {banner.title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {banner.body}
          </Text>
        </View>
        <Pressable onPress={hideBanner} hitSlop={10}>
          <X size={18} color={colors.textSecondary} />
        </Pressable>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 8,
    left: 16,
    right: 16,
    zIndex: 100,
  },
  toast: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: { flex: 1 },
  title: { ...typography.title, fontSize: 14, color: colors.ink },
  subtitle: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
});
