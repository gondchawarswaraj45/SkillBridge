export const BRAND_COLORS = {
  primary: '#5146E5',
  primaryDark: '#4338CA',
  primarySoft: '#EEF2FF',
  secondary: '#8067F5',
  secondarySoft: '#F5F3FF',
  background: '#F8F9FC',
  card: '#FFFFFF',
  text: '#172033',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  successSoft: '#ECFDF5',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  info: '#3B82F6',
  infoSoft: '#EFF6FF',
};

export interface MobilePalette {
  mode: 'light' | 'dark';
  primary: string;
  secondary: string;
  background: string;
  card: string;
  cardAlt: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

export const LIGHT_PALETTE: MobilePalette = {
  mode: 'light',
  primary: '#5146E5',
  secondary: '#8067F5',
  background: '#F8F9FC',
  card: '#FFFFFF',
  cardAlt: '#F1F5F9',
  text: '#172033',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
};

export const DARK_PALETTE: MobilePalette = {
  mode: 'dark',
  primary: '#6366F1',
  secondary: '#A78BFA',
  background: '#0B1120',
  card: '#111827',
  cardAlt: '#1E293B',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#1E293B',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  info: '#60A5FA',
};

export function getPalette(isDark: boolean): MobilePalette {
  return isDark ? DARK_PALETTE : LIGHT_PALETTE;
}

export const ADMIN_THEME = {
  bg: '#020617',
  surface: '#0F172A',
  border: '#1E293B',
  inputBorder: '#334155',
  accent: '#F59E0B',
  accentSoft: 'rgba(245, 158, 11, 0.12)',
  accentBorder: 'rgba(245, 158, 11, 0.35)',
  accentText: '#FCD34D',
  text: '#FFFFFF',
  textSubtle: '#CBD5E1',
  textMuted: '#94A3B8',
  placeholder: '#64748B',
  primaryAction: '#4F46E5',
};

export const BADGE_SOFT_COLORS = {
  dark: {
    primary: '#312E81',
    secondary: '#4C1D95',
    success: '#064E3B',
    warning: '#78350F',
    danger: '#7F1D1D',
  },
  light: {
    primary: '#EEF2FF',
    secondary: '#F5F3FF',
    success: '#ECFDF5',
    warning: '#FFFBEB',
    danger: '#FEF2F2',
  },
};

export const ERROR_THEME = {
  bg: '#0F172A',
  card: '#1E293B',
  border: '#334155',
  text: '#FFFFFF',
  body: '#CBD5E1',
  error: '#FCA5A5',
  action: '#5146E5',
};
