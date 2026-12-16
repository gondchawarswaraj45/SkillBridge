export const STORAGE_KEYS = {
  AUTH_SESSION: 'skillbridge_auth_session_v3',
  APP_STATE: 'skillbridge_web_state_v2',
  LANGUAGE: 'skillbridge_language',
  ONBOARDING_DRAFTS: 'skillbridge_onboarding_drafts_v3',
  USERS_DB: 'skillbridge_users_db_v3',
  NOTIFICATIONS: 'skillbridge_notifications_v3',
  CALENDAR_EVENTS: 'skillbridge_calendar_events_v3',
  REVIEWS: 'skillbridge_reviews_v3',
  DISPUTES: 'skillbridge_disputes_v3',
  REPORTS: 'skillbridge_reports_v3',
  CATEGORIES: 'skillbridge_categories_v3',
  SKILLS: 'skillbridge_skills_v3',
  AI_LOGS: 'skillbridge_ai_logs_v3',
  AI_CONFIG: 'skillbridge_ai_config_v3',
  PLATFORM_SETTINGS: 'skillbridge_platform_settings_v3',
  USER_SETTINGS: 'skillbridge_user_settings_v3',
  SUPPORT_TICKETS: 'skillbridge_support_tickets_v3',
  AUDIT_LOGS: 'skillbridge_audit_logs_v3',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in browser environments
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
