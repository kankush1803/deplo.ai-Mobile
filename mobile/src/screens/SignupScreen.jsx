import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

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

export default function SignupScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#94a3b8"
        />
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
        <Pressable style={styles.button} onPress={() => navigation.navigate('App')}>
          <Text style={styles.buttonText}>Create Account</Text>
        </Pressable>
      </View>
      <Text style={styles.link}>
        Already have an account?{' '}
        <Pressable onPress={() => navigation.navigate('Login')}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Log in</Text>
        </Pressable>
      </Text>
    </View>
  );
}
