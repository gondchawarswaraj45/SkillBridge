import Constants from 'expo-constants';
import type { ApiResponse } from '@skillbridge/shared';
import {
  clearMobileAuthTokens,
  getMobileAccessToken,
  MOBILE_STORAGE_KEYS,
  setMobileAuthTokens,
} from './storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

function resolveMobileApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.replace(/\/$/, '');
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost') {
      return `http://${host}:8080/api/v1`;
    }
  }
  return 'http://localhost:8080/api/v1';
}

export const MOBILE_API_BASE_URL = resolveMobileApiBaseUrl();

export type MobileDataSource = 'LIVE_API' | 'LOCAL_FALLBACK';

export interface MobileServiceResult<T> {
  data: T;
  source: MobileDataSource;
  latencyMs: number;
  message?: string;
}

export class MobileHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'MobileHttpError';
    this.status = status;
  }
}

export function unwrapApiResponse<T>(payload: ApiResponse<T> | T): T {
  if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
}

async function tryRefreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = await AsyncStorage.getItem(MOBILE_STORAGE_KEYS.REFRESH_TOKEN);
    if (!refreshToken) return null;

    const res = await fetch(`${MOBILE_API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      await clearMobileAuthTokens();
      return null;
    }
    const json = (await res.json()) as ApiResponse<{
      accessToken?: string;
      refreshToken?: string;
    }>;
    const nextToken = json?.data?.accessToken;
    if (nextToken) {
      await setMobileAuthTokens(nextToken, json.data?.refreshToken);
      return nextToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function mobileApiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    timeoutMs?: number;
    retryAuth?: boolean;
  } = {}
): Promise<T> {
  const { method = 'GET', body, timeoutMs = 12000, retryAuth = true } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const token = await getMobileAccessToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${MOBILE_API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (res.status === 401 && retryAuth && !path.includes('/auth/login')) {
      const refreshed = await tryRefreshAccessToken();
      if (refreshed) {
        return mobileApiRequest<T>(path, { ...options, retryAuth: false });
      }
      await clearMobileAuthTokens();
    }

    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as { message?: string };
        if (errJson?.message) msg = errJson.message;
      } catch {
        // Ignore parse error
      }
      throw new MobileHttpError(res.status, msg);
    }

    const json = (await res.json()) as ApiResponse<T> | T;
    return unwrapApiResponse(json);
  } finally {
    clearTimeout(timeout);
  }
}

export async function mobileLiveApiCall<T>(
  requestFn: () => Promise<T>,
  fallbackFn: () => T | Promise<T>
): Promise<MobileServiceResult<T>> {
  const start = Date.now();
  try {
    const data = await requestFn();
    return {
      data,
      source: 'LIVE_API',
      latencyMs: Math.max(1, Date.now() - start),
    };
  } catch (err) {
    const data = await fallbackFn();
    return {
      data,
      source: 'LOCAL_FALLBACK',
      latencyMs: Math.max(1, Date.now() - start),
      message: err instanceof Error ? err.message : 'Using local SkillBridge engine',
    };
  }
}

export async function checkMobileBackendHealth() {
  return mobileLiveApiCall(
    () => mobileApiRequest<{ status: string; service?: string }>('/health', { timeoutMs: 4000 }),
    () => ({ status: 'LOCAL_DEMO', service: 'skillbridge-mobile-fallback' })
  );
}
