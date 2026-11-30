import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Play, Server, Activity, Cpu } from 'lucide-react-native';
import { colors, radius, typography } from '@/theme/theme';

const CARD_BG = {
  yellow: colors.cardYellow,
  lavender: colors.cardLavender,
  blue: colors.cardBlue,
};

const AVATAR_COLORS = ['#E3F5DA', '#FBD2E2', '#CDE8F8'];

export default function PastelProjectCard({
  project,
  variant = 'yellow',
  onPress,
  onStartPress,
}) {
  const bg = CARD_BG[variant] || colors.cardYellow;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: bg },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {/* Decorative flat vector-style illustration shapes */}
      <View style={styles.illustrationWrap} pointerEvents="none">
        <View style={styles.circleBig}>
          {variant === 'lavender' ? (
            <Activity size={52} color={colors.ink} strokeWidth={1.6} />
          ) : variant === 'blue' ? (
            <Cpu size={52} color={colors.ink} strokeWidth={1.6} />
          ) : (
            <Server size={52} color={colors.ink} strokeWidth={1.6} />
          )}
        </View>
        <View style={styles.barTall} />
        <View style={styles.barShort} />
      </View>

      <View style={styles.topContent}>
        <Text style={styles.title} numberOfLines={2}>
          {project.name}
        </Text>
        <Text style={styles.subtitle}>
          {project.framework || 'Service'} • {project.provider || 'manual'}
        </Text>

        {/* Member avatar stack */}
        <View style={styles.stackRow}>
          {AVATAR_COLORS.map((c, idx) => (
            <View
              key={c}
              style={[
                styles.memberAvatar,
                { backgroundColor: c, marginLeft: idx === 0 ? 0 : -12 },
              ]}
            >
              <Text style={styles.memberInitial}>{['A', 'S', 'M'][idx]}</Text>
            </View>
          ))}
          <View style={[styles.memberAvatar, styles.moreCircle, { marginLeft: -12 }]}>
            <Text style={styles.moreText}>+{project.deploymentsCount ?? 0}</Text>
          </View>
        </View>
      </View>

      {/* Bottom white pill CTA */}
      <Pressable
        onPress={onStartPress || onPress}
        style={({ pressed }) => [styles.ctaPill, pressed && { opacity: 0.9 }]}
      >
        <View>
          <Text style={styles.ctaLabel}>Inspect Project</Text>
          <Text style={styles.ctaSub}>
            {project.uptime
              ? `${project.uptime}% uptime • ${project.avgLatencyMs ?? 0}ms`
              : `${project.deploymentsCount ?? 0} deployments • ${project.provider || 'manual'}`}
          </Text>
        </View>
        <View style={styles.playCircle}>
          <Play size={18} color={colors.textOnDark} fill={colors.textOnDark} />
        </View>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: 20,
    minHeight: 270,
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  illustrationWrap: {
    position: 'absolute',
    right: -12,
    bottom: 68,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    opacity: 0.9,
  },
  circleBig: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 2,
    borderColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  barTall: {
    width: 24,
    height: 86,
    borderRadius: 12,
    backgroundColor: colors.primaryDark,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  barShort: {
    width: 24,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.ink,
  },
  topContent: {
    maxWidth: '72%',
  },
  title: {
    ...typography.h2,
    color: colors.ink,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textPrimary,
    marginTop: 6,
    fontWeight: '500',
  },
  stackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInitial: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  moreCircle: {
    backgroundColor: colors.ink,
  },
  moreText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textOnDark,
  },
  ctaPill: {
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    paddingLeft: 22,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  ctaLabel: {
    ...typography.body,
    fontWeight: '700',
    color: colors.ink,
  },
  ctaSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  playCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
});
