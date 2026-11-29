import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme/theme';

export default function CircularIconButton({
  icon: Icon,
  onPress,
  onLavender = false,
  accessibilityLabel,
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.btn,
        onLavender ? styles.btnLavender : styles.btnDefault,
        pressed && { transform: [{ scale: 0.96 }], opacity: 0.85 },
      ]}
    >
      {Icon ? <Icon size={22} color={colors.ink} strokeWidth={1.75} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  btnDefault: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  btnLavender: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(0, 0, 0, 0.25)',
  },
});
