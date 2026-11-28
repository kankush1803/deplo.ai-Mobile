import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 24 },
  card: { backgroundColor: '#1e293b', padding: 24, borderRadius: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  button: {
    backgroundColor: '#0ea5e9',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  link: { color: '#0ea5e9', marginTop: 12, textAlign: 'center' },
});

export default function LoginScreen({ navigation }) {
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleLogin = async () => {
    await secureStore.setToken('demo-token');
    setAuth({ id: '1', email: 'user@deplo.ai', name: 'User' }, 'demo-token');
    navigation.navigate('App');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Login</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
        />
        <Pressable style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Sign In</Text>
        </Pressable>
      </View>
      <Text style={styles.link}>
        Don't have an account?{' '}
        <Pressable onPress={() => navigation.navigate('Signup')}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Sign up</Text>
        </Pressable>
      </Text>
    </View>
  );
}
