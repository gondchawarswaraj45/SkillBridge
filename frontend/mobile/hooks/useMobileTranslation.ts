import { useCallback } from 'react';
import { translate, type SupportedLanguage, type TranslationKey } from '@skillbridge/shared';
import { useMobileApp } from '../context/MobileAppContext';

export function useMobileTranslation() {
  const { userSettings, updateUserSettingsMobile } = useMobileApp();
  const language: SupportedLanguage = userSettings.language || 'en';

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      updateUserSettingsMobile({ language: lang });
    },
    [updateUserSettingsMobile]
  );

  const t = useCallback(
    (key: TranslationKey, fallback?: string) => translate(language, key, fallback),
    [language]
  );

  return { language, setLanguage, t };
}
