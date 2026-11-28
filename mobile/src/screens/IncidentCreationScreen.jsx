import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { storage } from '@/storage/storage';
import { api } from '@/services/api';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12 },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  label: { color: '#94a3b8', fontSize: 12, marginBottom: 6 },
  button: {
    backgroundColor: '#0ea5e9',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  secondary: { backgroundColor: '#334155', marginTop: 8 },
  imageRow: { flexDirection: 'row', marginVertical: 10 },
  imagePreview: { width: 80, height: 80, borderRadius: 8, marginRight: 8, backgroundColor: '#334155' },
  remove: { backgroundColor: '#ef4444', padding: 6, borderRadius: 6, marginLeft: 6 },
  removeText: { color: '#fff', fontWeight: 'bold' },
  error: { color: '#ef4444', marginBottom: 8, textAlign: 'center' },
  draftSaved: { color: '#10b981', textAlign: 'center', marginBottom: 8 },
});

const SEVERITIES = ['low', 'medium', 'high', 'critical'];

const PROJECTS = [
  { id: '1', name: 'deplo.ai Web' },
  { id: '2', name: 'Mobile API' },
  { id: '3', name: 'Admin Dashboard' },
];

export default function IncidentCreationScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [imageUri, setImageUri] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission', 'Camera permission is required to capture images.');
      return false;
    }
    return true;
  };

  const requestLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission', 'Gallery permission is required to select images.');
      return false;
    }
    return true;
  };

  const captureImage = async () => {
    const allowed = await requestCameraPermission();
    if (!allowed) return;
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Camera unavailable or failed to capture image.');
    }
  };

  const pickImage = async () => {
    const allowed = await requestLibraryPermission();
    if (!allowed) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Failed to select image from gallery.');
    }
  };

  const removeImage = () => setImageUri(null);

  const saveDraft = async () => {
    const draft = {
      id: Date.now().toString(),
      title,
      description,
      projectId,
      severity,
      imageUri,
    };
    await storage.saveIncidentDraft(draft);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!title || !description || !projectId) {
      setError('Title, description, and project are required.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      form.append('projectId', projectId);
      form.append('severity', severity);
      if (imageUri) {
        form.append('image', {
          uri: imageUri,
          type: 'image/jpeg',
          name: 'incident.jpg',
        });
      }
      await api.post('/incidents', form);
      await storage.removeIncidentDraft(Date.now().toString());
      navigation.goBack();
    } catch {
      setError('Upload failed. Please retry.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Report Incident</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Incident title"
        />
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="What happened?"
        />
        <Text style={styles.label}>Project</Text>
        <TextInput
          style={styles.input}
          value={projectId}
          onChangeText={setProjectId}
          placeholder="Project ID"
        />
        <Text style={styles.label}>Severity</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
          {SEVERITIES.map((s) => (
            <Pressable
              key={s}
              style={[
                { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginRight: 6, marginBottom: 6 },
                severity === s ? { backgroundColor: '#0ea5e944', borderWidth: 1, borderColor: '#0ea5e9' } : { backgroundColor: '#334155' },
              ]}
              onPress={() => setSeverity(s)}
            >
              <Text style={{ color: severity === s ? '#fff' : '#94a3b8' }}>{s}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Screenshot (optional)</Text>
        <View style={styles.imageRow}>
          <Pressable style={[styles.button, { backgroundColor: '#334155', padding: 10 }]} onPress={captureImage}>
            <Text style={{ color: '#0ea5e9', fontSize: 10 }}>Camera</Text>
          </Pressable>
          <Pressable style={[styles.button, { backgroundColor: '#334155', padding: 10 }]} onPress={pickImage}>
            <Text style={{ color: '#0ea5e9', fontSize: 10 }}>Gallery</Text>
          </Pressable>
          {imageUri && (
            <>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <Pressable style={styles.remove} onPress={removeImage}>
                <Text style={styles.removeText}>×</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.button, { marginTop: 16 }]} onPress={saveDraft}>
        <Text style={styles.buttonText}>Save Draft</Text>
      </Pressable>
      <Pressable style={[styles.secondary, { marginTop: 8 }]} onPress={handleSubmit}>
        <Text style={styles.buttonText}>{uploading ? 'Submitting...' : 'Submit Incident'}</Text>
      </Pressable>
    </ScrollView>
  );
}
