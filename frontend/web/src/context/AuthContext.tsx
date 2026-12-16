import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserRole, AccountStatus, SupportedLanguage } from '@skillbridge/shared';
import { readStorage, writeStorage, removeStorage, STORAGE_KEYS } from '@/services/storage';
import { useToast } from '@/context/ToastContext';

export interface AuthSessionUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  suspensionReason?: string;
  emailVerified: boolean;
  identityVerified: boolean;
  twoFactorEnabled: boolean;
  onboardingCompleted: boolean;
  avatarUrl?: string;
}

interface AuthContextType {
  sessionUser: AuthSessionUser | null;
  isAuthenticated: boolean;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  setSessionUserState: (user: AuthSessionUser | null, rememberMe?: boolean, accessToken?: string) => void;
  updateSessionUser: (patch: Partial<AuthSessionUser>) => void;
  clearSession: () => void;
}

const TOKEN_STORAGE_KEY = 'skillbridge_access_token';
const AuthContext = createContext<AuthContextType | undefined>(undefined);

function readInitialSession(): AuthSessionUser | null {
  try {
    const ss = sessionStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (ss) return JSON.parse(ss) as AuthSessionUser;
  } catch {
    // Ignore sessionStorage read errors
  }
  return readStorage<AuthSessionUser | null>(STORAGE_KEYS.AUTH_SESSION, null);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toast = useToast();

  const [sessionUser, setSessionUser] = useState<AuthSessionUser | null>(readInitialSession);
  const [language, setLanguageState] = useState<SupportedLanguage>(() =>
    readStorage<SupportedLanguage>(STORAGE_KEYS.LANGUAGE, 'en')
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LANGUAGE, language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      toast.info('Language Updated', `Interface language switched to ${lang.toUpperCase()}`);
    },
    [toast]
  );

  const setSessionUserState = useCallback(
    (user: AuthSessionUser | null, rememberMe = true, accessToken?: string) => {
      setSessionUser(user);
      if (!user) {
        removeStorage(STORAGE_KEYS.AUTH_SESSION);
        try {
          sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
        } catch {
          // Ignore
        }
        removeStorage(TOKEN_STORAGE_KEY);
        return;
      }

      if (rememberMe) {
        writeStorage(STORAGE_KEYS.AUTH_SESSION, user);
        try {
          sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
        } catch {
          // Ignore
        }
      } else {
        removeStorage(STORAGE_KEYS.AUTH_SESSION);
        try {
          sessionStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(user));
        } catch {
          // Ignore
        }
      }

      if (accessToken) {
        try {
          localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
        } catch {
          // Ignore
        }
      }
    },
    []
  );

  const updateSessionUser = useCallback((patch: Partial<AuthSessionUser>) => {
    setSessionUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      try {
        if (sessionStorage.getItem(STORAGE_KEYS.AUTH_SESSION)) {
          sessionStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(next));
        } else {
          writeStorage(STORAGE_KEYS.AUTH_SESSION, next);
        }
      } catch {
        writeStorage(STORAGE_KEYS.AUTH_SESSION, next);
      }
      return next;
    });
  }, []);

  const clearSession = useCallback(() => {
    setSessionUser(null);
    removeStorage(STORAGE_KEYS.AUTH_SESSION);
    removeStorage(TOKEN_STORAGE_KEY);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        sessionUser,
        isAuthenticated: Boolean(sessionUser),
        language,
        setLanguage,
        setSessionUserState,
        updateSessionUser,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
