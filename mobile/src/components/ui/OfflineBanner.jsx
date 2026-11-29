import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WifiOff } from 'lucide-react-native';
import { useNetwork } from '@/hooks/useNetwork';
import { colors } from '@/theme/theme';

export default function OfflineBanner() {
  const isOnline = useNetwork();

  if (isOnline) return null;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.banner}>
        <WifiOff size={15} color="#fff" />
        <Text style={styles.text}>You're offline. Showing last loaded data.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.danger,
  },
  banner: {
    backgroundColor: colors.danger,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
