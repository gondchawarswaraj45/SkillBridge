import { useCallback } from 'react';
import { translate, type TranslationKey } from '@skillbridge/shared';
import { useAuth } from '@/context/AuthContext';

export function useTranslation() {
  const { language, setLanguage } = useAuth();

  const t = useCallback(
    (key: TranslationKey, fallback?: string) => translate(language, key, fallback),
    [language]
  );

  return { language, setLanguage, t };
}
