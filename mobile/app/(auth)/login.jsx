import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';
import CircularIconButton from '@/components/ui/CircularIconButton';
import { colors, radius, typography } from '@/theme/theme';

export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('ankush@deplo.ai');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    await secureStore.setToken('demo-jwt-token');
    setAuth({ id: '1', name: 'Ankush Kumar', email: email.trim() }, 'demo-jwt-token');
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <CircularIconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          />
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>Welcome back!</Text>
          <Text style={styles.subtitle}>Sign in to monitor your deployments and alerts</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@company.com"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
          />

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={handleLogin}
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Pressable onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.footerLink}>Sign up</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  topBar: { marginBottom: 24 },
  header: { marginBottom: 24 },
  title: { ...typography.display, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 6 },
  card: {
    backgroundColor: colors.surfaceMuted,
    padding: 20,
    borderRadius: radius.lg,
  },
  label: { ...typography.caption, color: colors.textPrimary, fontWeight: '600', marginBottom: 8 },
  input: {
    height: 54,
    backgroundColor: colors.background,
    color: colors.ink,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 15,
  },
  errorBanner: {
    backgroundColor: colors.dangerDim,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: 14,
  },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  button: {
    height: 56,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: colors.textOnDark, fontWeight: '700', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { ...typography.body, color: colors.textSecondary },
  footerLink: { ...typography.body, color: colors.accentLink, fontWeight: '700' },
});
