import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Rocket } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';
import { colors } from '@/theme/theme';

export default function IndexScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = await secureStore.getToken();
      if (!active) return;
      if (token) {
        setAuth({ id: '1', name: 'Ankush Kumar', email: 'ankush@deplo.ai' }, token);
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/onboarding');
      }
      setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [router, setAuth]);

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Rocket size={36} color={colors.primary} />
      </View>
      <Text style={styles.title}>deplo.ai</Text>
      <Text style={styles.subtitle}>Deployment monitoring made simple</Text>
      {checking ? <ActivityIndicator size="small" color={colors.primary} style={styles.loader} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
    padding: 24,
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primaryDim,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 6,
  },
  loader: {
    marginTop: 24,
  },
});
