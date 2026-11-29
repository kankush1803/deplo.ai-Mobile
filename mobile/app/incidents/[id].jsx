import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useIncidentsStore } from '@/store/useStore';
import CircularIconButton from '@/components/ui/CircularIconButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

export default function IncidentDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const storedIncident = useIncidentsStore((s) => s.incidents[String(id)]);
  const [imageError, setImageError] = useState(false);

  const {
    data: incident,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['incident', String(id)],
    queryFn: async () => {
      const { data } = await api.get(`/incidents/${id}`);
      return data?.incident || data;
    },
    placeholderData: storedIncident,
    enabled: !!id,
  });

  const remoteUrl = incident?.imageUrl || incident?.remoteImageUrl || incident?.attachments?.[0]?.url || null;
  const localUri = !remoteUrl ? storedIncident?.imageUri || incident?.imageUri || null : null;
  const displayImage = remoteUrl || localUri;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <CircularIconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          />
          {incident?.severity ? <StatusBadge status={incident.severity} /> : null}
        </View>

        {isLoading && !incident ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.ink} />
          </View>
        ) : error && !incident ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>Failed to load incident details.</Text>
            <Pressable style={styles.retryBtn} onPress={() => refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.title}>{incident?.title || 'Incident Details'}</Text>
            <Text style={styles.idText}>ID: {id}</Text>

            <View style={styles.card}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.desc}>
                {incident?.description || 'No description provided.'}
              </Text>

              {displayImage ? (
                <View style={{ marginTop: 16 }}>
                  <Text style={styles.label}>
                    {remoteUrl ? 'Uploaded Screenshot' : 'Attached Screenshot (not uploaded)'}
                  </Text>
                  {imageError ? (
                    <View style={styles.imageFallback}>
                      <Text style={styles.imageFallbackText}>Failed to load screenshot</Text>
                    </View>
                  ) : (
                    <Image
                      source={{ uri: displayImage }}
                      style={styles.image}
                      onError={() => setImageError(true)}
                    />
                  )}
                </View>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  center: { paddingVertical: 60, alignItems: 'center' },
  errorCard: {
    marginTop: 24,
    backgroundColor: colors.dangerDim,
    padding: 20,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  errorText: { color: colors.danger, fontSize: 14, fontWeight: '600', marginBottom: 12 },
  retryBtn: {
    backgroundColor: colors.ink,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  retryText: { color: colors.textOnDark, fontSize: 14, fontWeight: '700' },
  title: { ...typography.h1, color: colors.ink, marginTop: 20 },
  idText: { ...typography.caption, color: colors.textSecondary, marginTop: 4, marginBottom: 20 },
  card: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: 20,
  },
  label: { ...typography.caption, fontWeight: '700', color: colors.textSecondary, marginBottom: 6 },
  desc: { ...typography.body, color: colors.ink, lineHeight: 22 },
  image: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.border },
  imageFallback: {
    width: '100%',
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageFallbackText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
});
