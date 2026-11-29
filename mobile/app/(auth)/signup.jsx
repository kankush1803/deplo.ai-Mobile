import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { secureStore } from '@/storage/secureStore';
import { storage } from '@/storage/storage';
import { notificationService } from '@/services/notifications';
import { useAuthStore } from '@/store/useStore';
import { api } from '@/services/api';
import CircularIconButton from '@/components/ui/CircularIconButton';
import { colors, radius, typography } from '@/theme/theme';

function promptNotificationPermissionIfUndetermined() {
  return new Promise((resolve) => {
    if (Platform.OS === 'web') {
      resolve();
      return;
    }
    notificationService
      .getPermissionStatus()
      .then(({ status }) => {
        if (status !== 'undetermined') {
          resolve();
          return;
        }
        const { Alert } = require('react-native');
        Alert.alert(
          'Deployment Alerts',
          'Get notified when a deployment finishes or fails',
          [
            {
              text: 'Not now',
              style: 'cancel',
              onPress: async () => {
                await storage.saveSettings({ pushEnabled: false });
                resolve();
              },
            },
            {
              text: 'Enable',
              onPress: async () => {
                const { granted } = await notificationService.registerForPushNotificationsAsync();
                await storage.saveSettings({ pushEnabled: granted });
                resolve();
              },
            },
          ]
        );
      })
      .catch(() => resolve());
  });
}

export default function SignupScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail || password.length < 6) {
      setError('Enter your name, email, and a password (6+ characters).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      let user = null;
      let token = null;
      try {
        const { data } = await api.post('/auth/register', {
          name: name.trim(),
          email: trimmedEmail,
          password,
        });
        user = data.user;
        token = data.token;
      } catch (err) {
        if (!process.env.EXPO_PUBLIC_API_URL && !err?.response) {
          user = { id: '1', name: name.trim(), email: trimmedEmail };
          token = 'demo-jwt-token';
        } else {
          setError(err?.response?.data?.message || 'Registration failed. Please try again.');
          return;
        }
      }

      if (!token) {
        setError('Invalid response from server.');
        return;
      }

      await secureStore.setToken(token);
      setAuth(user || { name: name.trim(), email: trimmedEmail }, token);
      await promptNotificationPermissionIfUndetermined();
      router.replace('/(tabs)');
    } finally {
      setLoading(false);
    }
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
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start monitoring your cloud deployments in seconds</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ankush Kumar"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Work Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="ankush@deplo.ai"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 characters"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
          />

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              loading && { opacity: 0.7 },
              pressed && { transform: [{ scale: 0.97 }] },
            ]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerLink}>Sign in</Text>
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
