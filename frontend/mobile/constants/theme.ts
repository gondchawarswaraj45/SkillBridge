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
