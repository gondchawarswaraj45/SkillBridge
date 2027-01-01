import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  SafeAreaView,
  ViewStyle,
  TextInputProps,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { translate } from '@skillbridge/shared';
import { BADGE_SOFT_COLORS } from '../constants/theme';
import { useMobileApp } from '../context/MobileAppContext';
import { FadeSlideIn, PressableScale } from './Motion';

export const ScreenContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { palette } = useMobileApp();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }}>
      {children}
    </SafeAreaView>
  );
};

export const AppHeader: React.FC<{
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, showBack = true, rightSlot }) => {
  const router = useRouter();
  const { palette, isDark, toggleTheme, userSettings } = useMobileApp();
  const backLabel = translate(userSettings.language || 'en', 'common.back');

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: palette.card,
          borderBottomColor: palette.border,
        },
      ]}
    >
      <View style={styles.headerLeft}>
        {showBack && (
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: palette.cardAlt }]}
            activeOpacity={0.75}
          >
            <Text style={{ color: palette.text, fontWeight: '700', fontSize: 13 }}>← {backLabel}</Text>
          </TouchableOpacity>
        )}
        <View style={{ flexShrink: 1 }}>
          <Text style={[styles.headerTitle, { color: palette.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.headerSub, { color: palette.textMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.headerRight}>
        {rightSlot}
        <TouchableOpacity
          onPress={toggleTheme}
          style={[styles.themeBtn, { backgroundColor: palette.cardAlt, borderColor: palette.border }]}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: palette.text }}>
            {isDark ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
  animated?: boolean;
  delay?: number;
}> = ({ children, style, animated = false, delay = 0 }) => {
  const { palette } = useMobileApp();
  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
  return animated ? <FadeSlideIn delay={delay}>{content}</FadeSlideIn> : content;
};

export type BadgeTone = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral';

export const Badge: React.FC<{ label: string; tone?: BadgeTone }> = ({
  label,
  tone = 'primary',
}) => {
  const { palette, isDark } = useMobileApp();
  const soft = isDark ? BADGE_SOFT_COLORS.dark : BADGE_SOFT_COLORS.light;
  const colors: Record<BadgeTone, { bg: string; fg: string }> = {
    primary: { bg: soft.primary, fg: palette.primary },
    secondary: { bg: soft.secondary, fg: palette.secondary },
    success: { bg: soft.success, fg: palette.success },
    warning: { bg: soft.warning, fg: palette.warning },
    danger: { bg: soft.danger, fg: palette.danger },
    neutral: { bg: palette.cardAlt, fg: palette.textMuted },
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors[tone].bg }]}>
      <Text style={[styles.badgeText, { color: colors[tone].fg }]}>{label}</Text>
    </View>
  );
};

export const PrimaryButton: React.FC<{
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success';
  style?: ViewStyle;
  loading?: boolean;
  disabled?: boolean;
}> = ({ label, onPress, variant = 'primary', style, loading = false, disabled = false }) => {
  const { palette } = useMobileApp();

  const bg =
    variant === 'outline'
      ? 'transparent'
      : variant === 'secondary'
      ? palette.secondary
      : variant === 'danger'
      ? palette.danger
      : variant === 'success'
      ? palette.success
      : palette.primary;

  const fg = variant === 'outline' ? palette.text : '#FFFFFF';

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      scaleTo={0.96}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          opacity: disabled || loading ? 0.65 : 1,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: variant === 'outline' ? palette.border : 'transparent',
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        {loading ? <ActivityIndicator size="small" color={fg} /> : null}
        <Text style={[styles.buttonText, { color: fg, marginLeft: loading ? 8 : 0 }]}>{label}</Text>
      </View>
    </PressableScale>
  );
};

export const FilterChip: React.FC<{
  label: string;
  active: boolean;
  onPress: () => void;
}> = ({ label, active, onPress }) => {
  const { palette } = useMobileApp();
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.94}
      style={[
        styles.chip,
        {
          backgroundColor: active ? palette.primary : palette.card,
          borderColor: active ? palette.primary : palette.border,
        },
      ]}
    >
      <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#FFFFFF' : palette.textMuted }}>
        {label}
      </Text>
    </PressableScale>
  );
};

export const StatTile: React.FC<{
  label: string;
  value: string | number;
  accent?: string;
  delay?: number;
}> = ({ label, value, accent, delay = 0 }) => {
  const { palette } = useMobileApp();
  return (
    <FadeSlideIn delay={delay} style={{ flex: 1 }}>
      <View
        style={[
          styles.statTile,
          {
            backgroundColor: palette.card,
            borderColor: palette.border,
          },
        ]}
      >
        <Text style={[styles.statVal, { color: accent || palette.text }]}>{value}</Text>
        <Text style={[styles.statLbl, { color: palette.textMuted }]}>{label}</Text>
      </View>
    </FadeSlideIn>
  );
};

export const FieldInput: React.FC<
  TextInputProps & { label: string; error?: string }
> = ({ label, error, style, ...rest }) => {
  const { palette } = useMobileApp();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={palette.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: palette.cardAlt,
            borderColor: error ? palette.danger : palette.border,
            color: palette.text,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={{ color: palette.danger, fontSize: 11, fontWeight: '700', marginTop: 4 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 11,
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  statTile: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
  },
  statVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  statLbl: {
    fontSize: 11,
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
});
