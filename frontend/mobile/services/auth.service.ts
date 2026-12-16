import type { MobileRole, MobileUser } from '../types/mobileTypes';
import { mobileApiRequest, mobileLiveApiCall, type MobileServiceResult } from './api';
import { clearMobileAuthTokens, setMobileAuthTokens } from './storage';

export interface MobileAuthResult {
  accessToken: string;
  refreshToken?: string;
  user: Partial<MobileUser> & {
    email: string;
    role: MobileRole;
    name?: string;
    fullName?: string;
  };
}

export const mobileAuthService = {
  async login(
    payload: { email: string; password: string; preferredRole: MobileRole },
    fallback: () => MobileAuthResult
  ): Promise<MobileServiceResult<MobileAuthResult>> {
    const res = await mobileLiveApiCall(
      () =>
        mobileApiRequest<MobileAuthResult>('/auth/login', {
          method: 'POST',
          body: payload,
        }),
      fallback
    );

    if (res.data.accessToken) {
      await setMobileAuthTokens(res.data.accessToken, res.data.refreshToken);
    }
    return res;
  },

  async register(
    payload: {
      fullName: string;
      email: string;
      password: string;
      role: 'FREELANCER' | 'CLIENT';
      titleOrCompany?: string;
      skills?: string[];
    },
    fallback: () => MobileAuthResult
  ): Promise<MobileServiceResult<MobileAuthResult>> {
    const res = await mobileLiveApiCall(
      () =>
        mobileApiRequest<MobileAuthResult>('/auth/register', {
          method: 'POST',
          body: payload,
        }),
      fallback
    );

    if (res.data.accessToken) {
      await setMobileAuthTokens(res.data.accessToken, res.data.refreshToken);
    }
    return res;
  },

  async verifyEmail(
    payload: { email: string; otp: string },
    fallback: () => { verified: boolean }
  ): Promise<MobileServiceResult<{ verified: boolean }>> {
    return mobileLiveApiCall(
      () =>
        mobileApiRequest<{ verified: boolean }>('/auth/verify-email', {
          method: 'POST',
          body: payload,
        }),
      fallback
    );
  },

  async forgotPassword(
    email: string,
    fallback: () => { dispatched: boolean }
  ): Promise<MobileServiceResult<{ dispatched: boolean }>> {
    return mobileLiveApiCall(
      () =>
        mobileApiRequest<{ dispatched: boolean }>('/auth/forgot-password', {
          method: 'POST',
          body: { email },
        }),
      fallback
    );
  },

  async logout(): Promise<void> {
    try {
      await mobileApiRequest('/auth/logout', { method: 'POST', timeoutMs: 3000 });
    } catch {
      // Proceed with local token cleanup regardless
    } finally {
      await clearMobileAuthTokens();
    }
  },
};
