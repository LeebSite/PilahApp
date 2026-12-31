import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, useTheme } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function PrimaryButton({
  label,
  icon,
  onPress,
  disabled,
  destructive,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  const theme = useTheme();
  const background = destructive ? theme.trashSolid : theme.primary;
  const foreground = theme.onPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        { backgroundColor: background, opacity: disabled ? 0.45 : pressed ? 0.82 : 1 },
      ]}>
      {icon ? <Ionicons name={icon} size={20} color={foreground} /> : null}
      <Text style={[styles.primaryButtonText, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({
  label,
  icon,
  onPress,
  disabled,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghostButton,
        {
          borderColor: theme.border,
          backgroundColor: theme.surface,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}>
      {icon ? <Ionicons name={icon} size={20} color={theme.text} /> : null}
      <Text style={[styles.ghostButtonText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

export function StateView({
  icon,
  title,
  message,
  children,
  loading,
  summaryValue,
  summaryLabel,
}: {
  icon: IconName;
  title: string;
  message: string;
  children?: ReactNode;
  loading?: boolean;
  summaryValue?: string;
  summaryLabel?: string;
}) {
  const theme = useTheme();
  const isSuccess = icon.startsWith('checkmark');
  return (
    <View style={styles.state}>
      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} />
      ) : isSuccess ? (
        <View style={[styles.successIcon, { backgroundColor: theme.primaryContainer }]}>
          <Ionicons name={icon} size={30} color={theme.primary} />
        </View>
      ) : (
        <Ionicons name={icon} size={30} color={theme.textMuted} />
      )}
      {summaryValue ? (
        <View style={styles.stateSummary}>
          <Text style={[styles.stateSummaryValue, { color: theme.text }]}>
            {summaryValue}
          </Text>
          {summaryLabel ? (
            <Text style={[styles.stateSummaryLabel, { color: theme.textMuted }]}>
              {summaryLabel}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Text style={[styles.stateTitle, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.stateMessage, { color: theme.textMuted }]}>{message}</Text>
      {children ? <View style={styles.stateActions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    minHeight: 56,
    borderRadius: 999,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: { fontFamily: fonts.bodySemi, fontSize: 16 },
  ghostButton: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ghostButtonText: { fontFamily: fonts.bodySemi, fontSize: 16 },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  successIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateSummary: { alignItems: 'center', gap: 2 },
  stateSummaryValue: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    fontVariant: ['tabular-nums'],
  },
  stateSummaryLabel: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  stateTitle: { fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 30, textAlign: 'center' },
  stateMessage: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  stateActions: { alignSelf: 'stretch', gap: 12, marginTop: 8 },
});
