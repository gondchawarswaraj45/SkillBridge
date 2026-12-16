import type { AccountStatus, ApiResponse, UserRole } from '@skillbridge/shared';
import type { RegistrationMetadata } from '@/types/appTypes';
import {
  API_BASE_URL,
  apiClient,
  clearAuthTokens,
  liveApiCall,
  setAuthTokens,
  unwrapApiResponse,
  type ServiceResult,
} from '@/services/api';

export interface LoginPayload {
  email: string;
  password: string;
  preferredRole?: UserRole;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: 'CLIENT' | 'FREELANCER';
  metadata?: RegistrationMetadata;
}

export interface AuthTokenBundle {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
}

export interface AuthApiUser {
  id: string | number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  identityVerified?: boolean;
  twoFactorEnabled?: boolean;
  onboardingCompleted?: boolean;
  avatarUrl?: string;
}

export interface AuthLoginResponse extends AuthTokenBundle {
  user: AuthApiUser;
}

export interface OtpVerificationPayload {
  email: string;
  otp: string;
}

export interface PasswordResetPayload {
  email: string;
  token: string;
  newPassword: string;
}

export const authService = {
  async login(
    payload: LoginPayload,
    fallback: () => AuthLoginResponse
  ): Promise<ServiceResult<AuthLoginResponse>> {
    const result = await liveApiCall<AuthLoginResponse>(
      async () => {
        const res = await apiClient.post<ApiResponse<AuthLoginResponse>>(
          '/auth/login',
          payload,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );

    if (result.data.accessToken) {
      setAuthTokens(result.data.accessToken, result.data.refreshToken);
    }
    return result;
  },

  async register(
    payload: RegisterPayload,
    fallback: () => AuthLoginResponse
  ): Promise<ServiceResult<AuthLoginResponse>> {
    const result = await liveApiCall<AuthLoginResponse>(
      async () => {
        const res = await apiClient.post<ApiResponse<AuthLoginResponse>>(
          '/auth/register',
          payload,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );

    if (result.data.accessToken) {
      setAuthTokens(result.data.accessToken, result.data.refreshToken);
    }
    return result;
  },

  async verifyEmail(
    payload: OtpVerificationPayload,
    fallback: () => { verified: boolean; message: string }
  ): Promise<ServiceResult<{ verified: boolean; message: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ verified: boolean; message: string }>>(
          '/auth/verify-email',
          payload,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async resendOtp(
    email: string,
    fallback: () => { sent: boolean; message: string }
  ): Promise<ServiceResult<{ sent: boolean; message: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ sent: boolean; message: string }>>(
          '/auth/resend-otp',
          { email },
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async forgotPassword(
    email: string,
    fallback: () => { dispatched: boolean; message: string }
  ): Promise<ServiceResult<{ dispatched: boolean; message: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ dispatched: boolean; message: string }>>(
          '/auth/forgot-password',
          { email },
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async resetPassword(
    payload: PasswordResetPayload,
    fallback: () => { updated: boolean; message: string }
  ): Promise<ServiceResult<{ updated: boolean; message: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ updated: boolean; message: string }>>(
          '/auth/reset-password',
          payload,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async refreshSession(): Promise<AuthTokenBundle | null> {
    try {
      const res = await apiClient.post<ApiResponse<AuthTokenBundle>>(
        '/auth/refresh',
        {},
        { skipGlobalErrorRedirect: true }
      );
      const data = unwrapApiResponse(res.data);
      if (data.accessToken) {
        setAuthTokens(data.accessToken, data.refreshToken);
      }
      return data;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout', {}, { skipGlobalErrorRedirect: true, timeout: 3000 });
    } catch {
      // Clear local session regardless of backend availability
    } finally {
      clearAuthTokens();
    }
  },

  getGoogleOAuthUrl(role: 'CLIENT' | 'FREELANCER'): string {
    const base = API_BASE_URL.replace(/\/api\/v1$/, '');
    return `${base}/oauth2/authorization/google?role=${encodeURIComponent(role)}`;
  },
};
