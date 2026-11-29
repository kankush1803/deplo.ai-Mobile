import React, { useEffect, useRef, useState } from 'react';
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
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { storage } from '@/storage/storage';
import { api } from '@/services/api';
import { useProjects } from '@/hooks/useProjects';
import { useNetwork } from '@/hooks/useNetwork';
import { useIncidentsStore } from '@/store/useStore';
import CircularIconButton from '@/components/ui/CircularIconButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

const SEVERITIES = [
  { id: 'low', bg: colors.chipBlue },
  { id: 'medium', bg: colors.cardYellow },
  { id: 'high', bg: colors.chipPink },
  { id: 'critical', bg: colors.dangerDim },
];

async function persistImageLocally(tempUri, fileName = 'incident.jpg') {
  if (!tempUri || Platform.OS === 'web' || !FileSystem.documentDirectory) {
    return tempUri;
  }
  try {
    const ext = fileName.includes('.') ? fileName.split('.').pop() : 'jpg';
    const dest = `${FileSystem.documentDirectory}incident_${Date.now()}.${ext}`;
    await FileSystem.copyAsync({ from: tempUri, to: dest });
    return dest;
  } catch {
    return tempUri;
  }
}

export default function NewIncidentScreen() {
  const router = useRouter();
  const isOnline = useNetwork();
  const { data: projects = [] } = useProjects();
  const saveIncident = useIncidentsStore((s) => s.saveIncident);
  const draftIdRef = useRef(Date.now().toString());

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [imageUri, setImageUri] = useState(null);
  const [imageMimeType, setImageMimeType] = useState('image/jpeg');
  const [imageFileName, setImageFileName] = useState('incident.jpg');
  const [pendingAsset, setPendingAsset] = useState(null);
  const [pendingSource, setPendingSource] = useState(null);
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [draftSaved, setDraftSaved] = useState(false);
  const [error, setError] = useState(null);
  const [permError, setPermError] = useState(null);

  useEffect(() => {
    storage.getIncidentDrafts().then((drafts) => {
      if (Array.isArray(drafts) && drafts.length > 0) {
        const latest = drafts[drafts.length - 1];
        if (latest.id) draftIdRef.current = latest.id;
        if (latest.title) setTitle(latest.title);
        if (latest.description) setDescription(latest.description);
        if (latest.projectId) setProjectId(latest.projectId);
        if (latest.severity) setSeverity(latest.severity);
        if (latest.imageUri) setImageUri(latest.imageUri);
        if (latest.imageMimeType) setImageMimeType(latest.imageMimeType);
        if (latest.imageFileName) setImageFileName(latest.imageFileName);
      }
    });
  }, []);

  const explainAndRequestPermission = (label, getPermFn, reqPermFn) =>
    new Promise((resolve) => {
      if (Platform.OS === 'web') {
        resolve(true);
        return;
      }
      getPermFn()
        .then((current) => {
          if (current.status === 'granted') {
            resolve(true);
            return;
          }
          if (!current.canAskAgain) {
            setPermError(`${label} permission was denied. Enable it in Settings.`);
            Alert.alert(
              `${label} Permission Denied`,
              `Please enable ${label} access in system Settings to attach screenshots.`,
              [
                { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
                {
                  text: 'Open Settings',
                  onPress: () => {
                    Linking.openSettings();
                    resolve(false);
                  },
                },
              ]
            );
            return;
          }
          Alert.alert(
            `${label} Access`,
            `deplo.ai needs ${label.toLowerCase()} access so you can attach a screenshot to your incident report.`,
            [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
              {
                text: 'Continue',
                onPress: async () => {
                  const res = await reqPermFn();
                  if (res.status !== 'granted') {
                    setPermError(`${label} permission was denied.`);
                    if (!res.canAskAgain) {
                      Alert.alert(
                        `${label} Permission Denied`,
                        `Enable ${label} access in Settings.`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Open Settings', onPress: () => Linking.openSettings() },
                        ]
                      );
                    }
                    resolve(false);
                    return;
                  }
                  setPermError(null);
                  resolve(true);
                },
              },
            ]
          );
        })
        .catch(() => {
          setPermError(`Unable to check ${label.toLowerCase()} permission.`);
          resolve(false);
        });
    });

  const captureImage = async () => {
    setPermError(null);
    const allowed = await explainAndRequestPermission(
      'Camera',
      ImagePicker.getCameraPermissionsAsync,
      ImagePicker.requestCameraPermissionsAsync
    );
    if (!allowed) return;
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setPendingAsset({
          uri: asset.uri,
          mimeType: asset.mimeType || 'image/jpeg',
          fileName: asset.fileName || 'incident.jpg',
        });
        setPendingSource('camera');
      }
    } catch {
      setError('Camera unavailable or failed to capture image.');
    }
  };

  const pickImage = async () => {
    setPermError(null);
    const allowed = await explainAndRequestPermission(
      'Photo Library',
      ImagePicker.getMediaLibraryPermissionsAsync,
      ImagePicker.requestMediaLibraryPermissionsAsync
    );
    if (!allowed) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setPendingAsset({
          uri: asset.uri,
          mimeType: asset.mimeType || 'image/jpeg',
          fileName: asset.fileName || 'incident.jpg',
        });
        setPendingSource('gallery');
      }
    } catch {
      setError('Failed to select image from gallery.');
    }
  };

  const confirmPhoto = async () => {
    if (!pendingAsset?.uri) return;
    const localUri = await persistImageLocally(pendingAsset.uri, pendingAsset.fileName);
    setImageUri(localUri);
    setImageMimeType(pendingAsset.mimeType || 'image/jpeg');
    setImageFileName(pendingAsset.fileName || 'incident.jpg');
    setPendingAsset(null);
    setPendingSource(null);
  };

  const retakePhoto = () => {
    const src = pendingSource;
    setPendingAsset(null);
    setPendingSource(null);
    if (src === 'camera') captureImage();
    else pickImage();
  };

  const saveDraft = async () => {
    await storage.saveIncidentDraft({
      id: draftIdRef.current,
      title,
      description,
      projectId,
      severity,
      imageUri,
      imageMimeType,
      imageFileName,
    });
    setError(null);
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2500);
  };

  const handleSubmit = async () => {
    if (submitStatus === 'sending') return;
    if (!title.trim() || !description.trim() || !projectId) {
      setError('Title, description, and project are required.');
      return;
    }

    setSubmitStatus('sending');
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('projectId', projectId);
      formData.append('severity', severity);

      if (imageUri) {
        if (Platform.OS === 'web') {
          const blob = await (await fetch(imageUri)).blob();
          formData.append('image', blob, imageFileName || 'incident.jpg');
        } else {
          formData.append('image', {
            uri: imageUri,
            type: imageMimeType || 'image/jpeg',
            name: imageFileName || 'incident.jpg',
          });
        }
      }

      const headers =
        Platform.OS === 'web'
          ? { 'Content-Type': undefined }
          : { 'Content-Type': 'multipart/form-data' };

      const { data } = await api.post('/incidents', formData, {
        headers,
        transformRequest: (d) => d,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        },
      });

      const incidentId = String(data?.id || data?.incidentId);
      const remoteImageUrl = data?.imageUrl || data?.url || null;

      saveIncident({
        id: incidentId,
        title: title.trim(),
        description: description.trim(),
        projectId,
        severity,
        imageUrl: remoteImageUrl,
        remoteImageUrl,
        imageUri,
      });

      await storage.removeIncidentDraft(draftIdRef.current);
      setSubmitStatus('sent');
      router.replace(`/incidents/${incidentId}`);
    } catch (err) {
      setSubmitStatus('failed');
      setError(
        err?.response?.data?.message ||
          'Failed to submit incident. Check your connection and retry.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <CircularIconButton
              icon={ArrowLeft}
              onPress={() => router.back()}
              accessibilityLabel="Back"
            />
            <StatusBadge status={submitStatus} />
          </View>

          <Text style={styles.title}>Report Incident</Text>
          <Text style={styles.subtitle}>Log an outage or build failure with screenshots</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Short summary of the issue"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="Steps to reproduce or error details..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Project</Text>
            <View style={styles.chipRow}>
              {projects.map((p) => {
                const active = projectId === p.id;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => setProjectId(p.id)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {p.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Severity</Text>
            <View style={styles.chipRow}>
              {SEVERITIES.map((s) => {
                const active = severity === s.id;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setSeverity(s.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: s.bg },
                      active && styles.chipActive,
                    ]}
                  >
                    <Text style={styles.chipText}>
                      {s.id.charAt(0).toUpperCase() + s.id.slice(1)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Screenshot (optional)</Text>
            <View style={styles.mediaRow}>
              <Pressable style={styles.mediaBtn} onPress={captureImage}>
                <Camera size={18} color={colors.ink} />
                <Text style={styles.mediaBtnText}>Camera</Text>
              </Pressable>
              <Pressable style={styles.mediaBtn} onPress={pickImage}>
                <ImageIcon size={18} color={colors.ink} />
                <Text style={styles.mediaBtnText}>Gallery</Text>
              </Pressable>
            </View>

            {permError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{permError}</Text>
              </View>
            ) : null}

            {pendingAsset?.uri ? (
              <View style={styles.previewWrap}>
                <Image source={{ uri: pendingAsset.uri }} style={styles.previewImage} />
                <View style={styles.previewActions}>
                  <Pressable style={styles.usePhotoBtn} onPress={confirmPhoto}>
                    <Text style={styles.usePhotoText}>Use photo</Text>
                  </Pressable>
                  <Pressable style={styles.retakeBtn} onPress={retakePhoto}>
                    <Text style={styles.retakeText}>Retake</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {imageUri ? (
              <View style={styles.attachedWrap}>
                <Image source={{ uri: imageUri }} style={styles.attachedImage} />
                <Pressable style={styles.removeBtn} onPress={() => setImageUri(null)}>
                  <Text style={styles.removeText}>Remove Photo</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {submitStatus === 'sending' ? (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
              </View>
              <Text style={styles.progressText}>Uploading {uploadProgress}%</Text>
            </View>
          ) : null}

          {!isOnline ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>
                Offline: will retry when you're back online
              </Text>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {draftSaved ? (
            <View style={styles.draftBanner}>
              <Text style={styles.draftText}>Draft saved</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <Pressable style={styles.draftBtn} onPress={saveDraft}>
              <Text style={styles.draftBtnText}>Save Draft</Text>
            </Pressable>

            <Pressable
              style={[styles.submitBtn, submitStatus === 'sending' && styles.submitDisabled]}
              onPress={handleSubmit}
              disabled={submitStatus === 'sending'}
            >
              {submitStatus === 'sending' ? (
                <ActivityIndicator size="small" color={colors.textOnDark} />
              ) : null}
              <Text style={styles.submitBtnText}>
                {submitStatus === 'sending'
                  ? `Sending (${uploadProgress}%)...`
                  : submitStatus === 'failed'
                  ? 'Retry'
                  : 'Submit Incident'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 4, marginBottom: 20 },
  card: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 16,
  },
  label: { ...typography.caption, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  input: {
    backgroundColor: colors.background,
    color: colors.ink,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 16,
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
  },
  chipActive: { borderColor: colors.ink, backgroundColor: colors.primaryLight },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { fontWeight: '700' },
  mediaRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  mediaBtn: {
    flex: 1,
    height: 48,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mediaBtnText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  previewWrap: { marginTop: 12 },
  previewImage: { width: '100%', height: 200, borderRadius: radius.md, backgroundColor: colors.border },
  previewActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  usePhotoBtn: {
    flex: 1,
    height: 46,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  usePhotoText: { color: colors.textOnDark, fontSize: 14, fontWeight: '700' },
  retakeBtn: {
    flex: 1,
    height: 46,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retakeText: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  attachedWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  attachedImage: { width: 80, height: 80, borderRadius: radius.sm, backgroundColor: colors.border },
  removeBtn: {
    backgroundColor: colors.dangerDim,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  removeText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  progressWrap: { marginBottom: 12 },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primaryDark,
  },
  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: colors.dangerDim,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: 12,
  },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  draftBanner: {
    backgroundColor: colors.chipGreen,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: 12,
  },
  draftText: { color: colors.success, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  actions: { gap: 10 },
  draftBtn: {
    height: 54,
    borderRadius: radius.pill,
    backgroundColor: colors.cardYellow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  draftBtnText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  submitBtn: {
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitDisabled: { opacity: 0.6 },
  submitBtnText: { color: colors.textOnDark, fontSize: 16, fontWeight: '700' },
});
