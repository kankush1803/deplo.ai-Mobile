import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { Rocket } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';
import { colors, radius, typography } from '@/theme/theme';

export default function IndexScreen() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [target, setTarget] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = await secureStore.getToken();
      if (!active) return;
      if (token) {
        setAuth({ id: '1', name: 'Ankush Kumar', email: 'ankush@deplo.ai' }, token);
        setTarget('/(tabs)');
      } else {
        setTarget('/(auth)/onboarding');
      }
    })();
    return () => {
      active = false;
    };
  }, [setAuth]);

  if (target) {
    return <Redirect href={target} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Rocket size={36} color={colors.ink} strokeWidth={1.75} />
      </View>
      <Text style={styles.title}>deplo.ai</Text>
      <Text style={styles.subtitle}>Deployment monitoring made simple</Text>
      <ActivityIndicator size="small" color={colors.ink} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    padding: 24,
  },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    ...typography.display,
    color: colors.ink,
  },
  subtitle: {
    ...typography.body,
    color: colors.textPrimary,
    marginTop: 6,
  },
  loader: {
    marginTop: 24,
  },
});
