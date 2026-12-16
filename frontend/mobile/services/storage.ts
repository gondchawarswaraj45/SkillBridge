import AsyncStorage from '@react-native-async-storage/async-storage';

export const MOBILE_STORAGE_KEYS = {
  AUTH_SESSION: 'skillbridge_mobile_session_v1',
  ACCESS_TOKEN: 'skillbridge_mobile_access_token',
  REFRESH_TOKEN: 'skillbridge_mobile_refresh_token',
  THEME_DARK: 'skillbridge_mobile_theme_dark',
  SAVED_JOBS: 'skillbridge_mobile_saved_jobs',
} as const;

export async function readMobileStorage<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeMobileStorage<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write failures on constrained environments
  }
}

export async function removeMobileStorage(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export async function getMobileAccessToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(MOBILE_STORAGE_KEYS.ACCESS_TOKEN);
  } catch {
    return null;
  }
}

export async function setMobileAuthTokens(
  accessToken?: string | null,
  refreshToken?: string | null
): Promise<void> {
  try {
    if (accessToken) {
      await AsyncStorage.setItem(MOBILE_STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    }
    if (refreshToken) {
      await AsyncStorage.setItem(MOBILE_STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
  } catch {
    // Ignore
  }
}

export async function clearMobileAuthTokens(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.removeItem(MOBILE_STORAGE_KEYS.ACCESS_TOKEN),
      AsyncStorage.removeItem(MOBILE_STORAGE_KEYS.REFRESH_TOKEN),
    ]);
  } catch {
    // Ignore
  }
}
