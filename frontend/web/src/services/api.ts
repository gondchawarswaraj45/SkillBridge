import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@skillbridge/shared';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipGlobalErrorRedirect?: boolean;
    _retry?: boolean;
  }
  export interface InternalAxiosRequestConfig {
    skipGlobalErrorRedirect?: boolean;
    _retry?: boolean;
  }
}

export const ACCESS_TOKEN_KEY = 'skillbridge_access_token';
export const REFRESH_TOKEN_KEY = 'skillbridge_refresh_token';
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export type DataSourceMode = 'LIVE_API' | 'LOCAL_FALLBACK';

export interface ServiceResult<T> {
  data: T;
  source: DataSourceMode;
  latencyMs: number;
  message?: string;
}

export interface HealthCheckPayload {
  status: string;
  service?: string;
  version?: string;
  timestamp?: string;
}

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthTokens(accessToken?: string | null, refreshToken?: string | null): void {
  try {
    if (accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    }
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  } catch {
    // Ignore browser storage restrictions
  }
}

export function clearAuthTokens(): void {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let isRefreshing = false;
let refreshWaitQueue: Array<(token: string | null) => void> = [];

function resolveRefreshQueue(token: string | null) {
  refreshWaitQueue.forEach((cb) => cb(token));
  refreshWaitQueue = [];
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            refreshWaitQueue.push((newToken) => {
              if (!newToken) {
                reject(error);
                return;
              }
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(apiClient(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshRes = await axios.post<
            ApiResponse<{ accessToken: string; refreshToken?: string }>
          >(
            `${API_BASE_URL}/auth/refresh`,
            { refreshToken },
            { timeout: 8000 }
          );
          const nextAccessToken = refreshRes.data?.data?.accessToken;
          const nextRefreshToken = refreshRes.data?.data?.refreshToken;
          if (nextAccessToken) {
            setAuthTokens(nextAccessToken, nextRefreshToken);
            resolveRefreshQueue(nextAccessToken);
            originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
            return apiClient(originalRequest);
          }
        } catch {
          clearAuthTokens();
          resolveRefreshQueue(null);
        } finally {
          isRefreshing = false;
        }
      } else {
        clearAuthTokens();
      }
    }

    if (status === 401) {
      clearAuthTokens();
    }

    if (typeof window !== 'undefined' && status && !originalRequest?.skipGlobalErrorRedirect) {
      window.dispatchEvent(
        new CustomEvent('skillbridge:http-error', { detail: { status } })
      );
    }

    return Promise.reject(error);
  }
);

export function unwrapApiResponse<T>(payload: ApiResponse<T> | T): T {
  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    'success' in payload
  ) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
}

export function extractApiErrorMessage(err: unknown, fallback = 'Request failed'): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string; error?: string } | undefined;
    if (body?.message) return body.message;
    if (body?.error) return body.error;
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export async function liveApiCall<T>(
  requestFn: () => Promise<T>,
  fallbackFn: () => T | Promise<T>
): Promise<ServiceResult<T>> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const data = await requestFn();
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      data,
      source: 'LIVE_API',
      latencyMs: Math.max(1, Math.round(endedAt - startedAt)),
    };
  } catch (err) {
    const data = await fallbackFn();
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      data,
      source: 'LOCAL_FALLBACK',
      latencyMs: Math.max(1, Math.round(endedAt - startedAt)),
      message: extractApiErrorMessage(err, 'Using local SkillBridge engine'),
    };
  }
}

export async function checkBackendHealth(): Promise<ServiceResult<HealthCheckPayload>> {
  return liveApiCall<HealthCheckPayload>(
    async () => {
      const res = await apiClient.get<ApiResponse<HealthCheckPayload> | HealthCheckPayload>(
        '/health',
        { skipGlobalErrorRedirect: true, timeout: 4000 }
      );
      return unwrapApiResponse(res.data);
    },
    () => ({
      status: 'LOCAL_DEMO',
      service: 'skillbridge-web-fallback',
      timestamp: new Date().toISOString(),
    })
  );
}
