import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useIncidentsStore } from '@/store/useStore';
import CircularIconButton from '@/components/ui/CircularIconButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { colors, radius, typography } from '@/theme/theme';

export default function IncidentDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const incident = useIncidentsStore((s) => s.incidents[String(id)]);

  const displayImage = incident?.remoteImageUrl || incident?.imageUri;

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

        <Text style={styles.title}>{incident?.title || 'Incident Details'}</Text>
        <Text style={styles.idText}>ID: {id}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.desc}>
            {incident?.description || 'Incident report submitted.'}
          </Text>

          {displayImage ? (
            <View style={{ marginTop: 16 }}>
              <Text style={styles.label}>
                {incident?.remoteImageUrl ? 'Uploaded Screenshot' : 'Attached Screenshot'}
              </Text>
              <Image source={{ uri: displayImage }} style={styles.image} />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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
});
