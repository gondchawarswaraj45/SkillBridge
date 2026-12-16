import React, { createContext, useContext, useState, useEffect } from 'react';
import { readStorage, writeStorage, STORAGE_KEYS } from '@/services/storage';
import { useToast } from '@/context/ToastContext';

export type NotificationCategory =
  | 'PROJECTS'
  | 'PROPOSALS'
  | 'MESSAGES'
  | 'PAYMENTS'
  | 'MEETINGS'
  | 'SYSTEM';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  projectsCount: number;
  freelancersCount: number;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: string;
  usageCount: number;
}

export interface AuditLogItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export interface PlatformSettingsConfig {
  platformName: string;
  supportEmail: string;
  freelancerFeePercent: number;
  clientFeePercent: number;
  allowPublicRegistration: boolean;
  requireEmailVerification: boolean;
  maintenanceMode: boolean;
}

export interface AiHistoryRecord {
  id: string;
  toolName: string;
  route: string;
  inputSummary: string;
  score?: number;
  outputSummary: string;
  timestamp: string;
}

export interface AiConfigSettings {
  enableMatching: boolean;
  enableScamDetection: boolean;
  enableResumeAnalyzer: boolean;
  enableProposalAssistant: boolean;
  enableProjectGenerator: boolean;
  enableMeetingSummaries: boolean;
  modelTier: 'gemini-2.5-flash' | 'gemini-2.5-pro';
  dailyRequestLimitPerUser: number;
  rateLimitPerMinute: number;
}

export interface NotificationPreferencesConfig {
  emailNotifications: boolean;
  inAppNotifications: boolean;
  projectUpdates: boolean;
  paymentUpdates: boolean;
  messageAlerts: boolean;
  meetingReminders: boolean;
  marketingNotifications: boolean;
}

interface PlatformContextType {
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (item: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => void;

  categoriesList: CategoryRecord[];
  toggleCategoryActive: (id: string) => void;
  addCategory: (name: string) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;

  skillsList: SkillRecord[];
  addSkill: (name: string, category: string) => void;
  updateSkill: (id: string, name: string, category: string) => void;
  deleteSkill: (id: string) => void;
  mergeSkills: (sourceId: string, targetId: string) => void;

  auditLogs: AuditLogItem[];
  addAuditLog: (actor: string, action: string, target: string, details: string) => void;

  platformSettings: PlatformSettingsConfig;
  updatePlatformSettings: (partial: Partial<PlatformSettingsConfig>) => void;

  savedProjectIds: number[];
  toggleSavedProject: (projectId: number) => void;
  savedFreelancerIds: number[];
  toggleSavedFreelancer: (freelancerId: number) => void;

  aiHistory: AiHistoryRecord[];
  logAiRun: (entry: Omit<AiHistoryRecord, 'id' | 'timestamp'>) => void;

  notificationPreferences: NotificationPreferencesConfig;
  updateNotificationPreferences: (patch: Partial<NotificationPreferencesConfig>) => void;

  aiConfig: AiConfigSettings;
  updateAiConfig: (patch: Partial<AiConfigSettings>) => void;
}

const defaultNotifications: NotificationItem[] = [
  {
    id: 'NOTIF-1',
    category: 'PROPOSALS',
    title: 'Proposal Shortlisted',
    description: 'Apex Financial Labs shortlisted your proposal for Senior Platform Architect.',
    timestamp: '10 mins ago',
    read: false,
    link: '/freelancer/proposals',
  },
  {
    id: 'NOTIF-2',
    category: 'PAYMENTS',
    title: 'Milestone Escrow Funded',
    description: '$1,500.00 USD locked into Milestone 2 escrow vault.',
    timestamp: '1 hour ago',
    read: false,
    link: '/workspace/1',
  },
  {
    id: 'NOTIF-3',
    category: 'MEETINGS',
    title: 'Upcoming Architecture Sync',
    description: 'Video sync with Marcus Vance starts tomorrow at 3:00 PM.',
    timestamp: '3 hours ago',
    read: true,
    link: '/meetings',
  },
  {
    id: 'NOTIF-4',
    category: 'SYSTEM',
    title: 'AI Career Coach Update',
    description: '3 new high-match projects detected for your Spring Boot & React profile.',
    timestamp: 'Yesterday',
    read: true,
    link: '/marketplace',
  },
];

const defaultCategories: CategoryRecord[] = [
  { id: 'web-development', name: 'Web Development', slug: 'web-development', active: true, projectsCount: 42, freelancersCount: 310 },
  { id: 'mobile-development', name: 'Mobile Development', slug: 'mobile-development', active: true, projectsCount: 28, freelancersCount: 195 },
  { id: 'ui-ux-design', name: 'UI/UX Design', slug: 'ui-ux-design', active: true, projectsCount: 31, freelancersCount: 240 },
  { id: 'ai-machine-learning', name: 'AI & Machine Learning', slug: 'ai-machine-learning', active: true, projectsCount: 36, freelancersCount: 165 },
  { id: 'data-science', name: 'Data Science', slug: 'data-science', active: true, projectsCount: 19, freelancersCount: 120 },
  { id: 'cybersecurity', name: 'Cybersecurity', slug: 'cybersecurity', active: true, projectsCount: 14, freelancersCount: 88 },
  { id: 'digital-marketing', name: 'Digital Marketing', slug: 'digital-marketing', active: true, projectsCount: 22, freelancersCount: 175 },
  { id: 'content-writing', name: 'Content Writing', slug: 'content-writing', active: true, projectsCount: 25, freelancersCount: 210 },
  { id: 'video-editing', name: 'Video Editing', slug: 'video-editing', active: true, projectsCount: 17, freelancersCount: 140 },
  { id: 'cloud-computing', name: 'Cloud Computing', slug: 'cloud-computing', active: true, projectsCount: 21, freelancersCount: 132 },
];

const defaultSkills: SkillRecord[] = [
  { id: 'sk-1', name: 'React', category: 'Web Development', usageCount: 412 },
  { id: 'sk-2', name: 'TypeScript', category: 'Web Development', usageCount: 380 },
  { id: 'sk-3', name: 'Java', category: 'Web Development', usageCount: 295 },
  { id: 'sk-4', name: 'Spring Boot', category: 'Web Development', usageCount: 264 },
  { id: 'sk-5', name: 'Python', category: 'AI & Machine Learning', usageCount: 350 },
  { id: 'sk-6', name: 'React Native', category: 'Mobile Development', usageCount: 189 },
  { id: 'sk-7', name: 'Figma', category: 'UI/UX Design', usageCount: 274 },
  { id: 'sk-8', name: 'Docker', category: 'Cloud Computing', usageCount: 210 },
];

const defaultAuditLogs: AuditLogItem[] = [
  {
    id: 'AUD-101',
    actor: 'Super Admin',
    action: 'VERIFICATION_APPROVED',
    target: 'Swaraj Gondchawar',
    details: 'Identity and portfolio verified during Phase 0 audit.',
    timestamp: '2026-11-03 14:22 UTC',
  },
  {
    id: 'AUD-102',
    actor: 'AI Fraud Guard',
    action: 'ANOMALY_FLAGGED',
    target: 'CrypticSolutions Ltd (USR-8941)',
    details: '96% confidence off-platform payment solicitation detected.',
    timestamp: '2026-11-03 18:05 UTC',
  },
];

const defaultPlatformSettings: PlatformSettingsConfig = {
  platformName: 'SkillBridge',
  supportEmail: 'support@skillbridge.dev',
  freelancerFeePercent: 10,
  clientFeePercent: 3,
  allowPublicRegistration: true,
  requireEmailVerification: true,
  maintenanceMode: false,
};

const defaultAiHistory: AiHistoryRecord[] = [
  {
    id: 'AI-101',
    toolName: 'AI Resume Analyzer',
    route: '/freelancer/ai/resume-analyzer',
    inputSummary: 'Senior Full Stack Engineer CV (React, Spring Boot, MySQL)',
    score: 92,
    outputSummary: 'ATS 96% ready; suggested adding Kubernetes observability benchmarks.',
    timestamp: 'Today, 09:40 AM',
  },
  {
    id: 'AI-102',
    toolName: 'AI Proposal Assistant',
    route: '/freelancer/ai/proposal-assistant',
    inputSummary: 'Enterprise SaaS Analytics Portal ($5,400 fixed)',
    score: 94,
    outputSummary: 'Generated 3-milestone delivery pitch aligned to Recharts & RBAC requirements.',
    timestamp: 'Yesterday, 04:15 PM',
  },
];

const defaultNotificationPreferences: NotificationPreferencesConfig = {
  emailNotifications: true,
  inAppNotifications: true,
  projectUpdates: true,
  paymentUpdates: true,
  messageAlerts: true,
  meetingReminders: true,
  marketingNotifications: false,
};

const defaultAiConfig: AiConfigSettings = {
  enableMatching: true,
  enableScamDetection: true,
  enableResumeAnalyzer: true,
  enableProposalAssistant: true,
  enableProjectGenerator: true,
  enableMeetingSummaries: true,
  modelTier: 'gemini-2.5-flash',
  dailyRequestLimitPerUser: 50,
  rateLimitPerMinute: 20,
};

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toast = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage(STORAGE_KEYS.NOTIFICATIONS, defaultNotifications)
  );
  const [categoriesList, setCategoriesList] = useState<CategoryRecord[]>(() =>
    readStorage(STORAGE_KEYS.CATEGORIES, defaultCategories)
  );
  const [skillsList, setSkillsList] = useState<SkillRecord[]>(() =>
    readStorage(STORAGE_KEYS.SKILLS, defaultSkills)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() =>
    readStorage(STORAGE_KEYS.AUDIT_LOGS, defaultAuditLogs)
  );
  const [platformSettings, setPlatformSettings] = useState<PlatformSettingsConfig>(() =>
    readStorage(STORAGE_KEYS.PLATFORM_SETTINGS, defaultPlatformSettings)
  );
  const [savedProjectIds, setSavedProjectIds] = useState<number[]>(() =>
    readStorage('skillbridge_saved_projects_v3', [1])
  );
  const [savedFreelancerIds, setSavedFreelancerIds] = useState<number[]>(() =>
    readStorage('skillbridge_saved_freelancers_v3', [101])
  );
  const [aiHistory, setAiHistory] = useState<AiHistoryRecord[]>(() =>
    readStorage(STORAGE_KEYS.AI_LOGS, defaultAiHistory)
  );
  const [notificationPreferences, setNotificationPreferences] =
    useState<NotificationPreferencesConfig>(() =>
      readStorage('skillbridge_notification_prefs_v3', defaultNotificationPreferences)
    );
  const [aiConfig, setAiConfig] = useState<AiConfigSettings>(() =>
    readStorage('skillbridge_ai_config_v3', defaultAiConfig)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.CATEGORIES, categoriesList);
  }, [categoriesList]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.SKILLS, skillsList);
  }, [skillsList]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.AUDIT_LOGS, auditLogs);
  }, [auditLogs]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.PLATFORM_SETTINGS, platformSettings);
  }, [platformSettings]);
  useEffect(() => {
    writeStorage('skillbridge_saved_projects_v3', savedProjectIds);
  }, [savedProjectIds]);
  useEffect(() => {
    writeStorage('skillbridge_saved_freelancers_v3', savedFreelancerIds);
  }, [savedFreelancerIds]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.AI_LOGS, aiHistory);
  }, [aiHistory]);
  useEffect(() => {
    writeStorage('skillbridge_notification_prefs_v3', notificationPreferences);
  }, [notificationPreferences]);
  useEffect(() => {
    writeStorage('skillbridge_ai_config_v3', aiConfig);
  }, [aiConfig]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.info('Notifications Cleared', 'All notifications marked as read.');
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addNotification = (item: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => {
    setNotifications((prev) => [
      { ...item, id: `NOTIF-${Date.now()}`, read: false, timestamp: 'Just now' },
      ...prev,
    ]);
  };

  const toggleCategoryActive = (id: string) => {
    setCategoriesList((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
    toast.info('Category Updated', 'Category availability toggled.');
  };

  const addCategory = (name: string) => {
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!slug) return;
    setCategoriesList((prev) => [
      ...prev,
      { id: slug, name: name.trim(), slug, active: true, projectsCount: 0, freelancersCount: 0 },
    ]);
    toast.success('Category Added', `"${name.trim()}" is now active.`);
  };

  const updateCategory = (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setCategoriesList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: clean, slug } : c))
    );
    toast.info('Category Updated', `Renamed to "${clean}".`);
  };

  const deleteCategory = (id: string) => {
    setCategoriesList((prev) => prev.filter((c) => c.id !== id));
    toast.error('Category Deleted', 'Removed category from marketplace taxonomy.');
  };

  const addSkill = (name: string, category: string) => {
    if (!name.trim()) return;
    setSkillsList((prev) => [
      ...prev,
      { id: `sk-${Date.now()}`, name: name.trim(), category, usageCount: 1 },
    ]);
    toast.success('Skill Added', `Added "${name.trim()}" to ${category}.`);
  };

  const updateSkill = (id: string, name: string, category: string) => {
    if (!name.trim()) return;
    setSkillsList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: name.trim(), category } : s))
    );
    toast.info('Skill Updated', `Saved changes for "${name.trim()}".`);
  };

  const deleteSkill = (id: string) => {
    setSkillsList((prev) => prev.filter((s) => s.id !== id));
    toast.info('Skill Deleted', 'Removed skill tag from directory.');
  };

  const mergeSkills = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const source = skillsList.find((s) => s.id === sourceId);
    const target = skillsList.find((s) => s.id === targetId);
    if (!source || !target) return;
    setSkillsList((prev) =>
      prev
        .filter((s) => s.id !== sourceId)
        .map((s) =>
          s.id === targetId ? { ...s, usageCount: s.usageCount + source.usageCount } : s
        )
    );
    toast.success('Skills Merged', `Merged "${source.name}" into "${target.name}".`);
  };

  const addAuditLog = (actor: string, action: string, target: string, details: string) => {
    const entry: AuditLogItem = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      actor,
      action,
      target,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const updatePlatformSettings = (partial: Partial<PlatformSettingsConfig>) => {
    setPlatformSettings((prev) => ({ ...prev, ...partial }));
    toast.success('Platform Settings Saved', 'Configuration changes applied globally.');
  };

  const toggleSavedProject = (projectId: number) => {
    setSavedProjectIds((prev) => {
      const exists = prev.includes(projectId);
      toast.info(exists ? 'Bookmark Removed' : 'Project Saved', exists ? 'Removed from saved projects.' : 'Added to your Saved Projects.');
      return exists ? prev.filter((id) => id !== projectId) : [...prev, projectId];
    });
  };

  const toggleSavedFreelancer = (freelancerId: number) => {
    setSavedFreelancerIds((prev) => {
      const exists = prev.includes(freelancerId);
      toast.info(exists ? 'Removed' : 'Freelancer Saved', exists ? 'Removed from Saved Freelancers.' : 'Added to Saved Freelancers.');
      return exists ? prev.filter((id) => id !== freelancerId) : [...prev, freelancerId];
    });
  };

  const logAiRun = (entry: Omit<AiHistoryRecord, 'id' | 'timestamp'>) => {
    const newItem: AiHistoryRecord = {
      ...entry,
      id: `AI-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setAiHistory((prev) => [newItem, ...prev]);
  };

  const updateNotificationPreferences = (patch: Partial<NotificationPreferencesConfig>) => {
    setNotificationPreferences((prev) => ({ ...prev, ...patch }));
    toast.success('Notification Preferences Saved', 'Alert channels updated.');
  };

  const updateAiConfig = (patch: Partial<AiConfigSettings>) => {
    setAiConfig((prev) => ({ ...prev, ...patch }));
    toast.success('AI Configuration Saved', 'Platform AI parameters updated.');
  };

  return (
    <PlatformContext.Provider
      value={{
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        addNotification,
        categoriesList,
        toggleCategoryActive,
        addCategory,
        updateCategory,
        deleteCategory,
        skillsList,
        addSkill,
        updateSkill,
        deleteSkill,
        mergeSkills,
        auditLogs,
        addAuditLog,
        platformSettings,
        updatePlatformSettings,
        savedProjectIds,
        toggleSavedProject,
        savedFreelancerIds,
        toggleSavedFreelancer,
        aiHistory,
        logAiRun,
        notificationPreferences,
        updateNotificationPreferences,
        aiConfig,
        updateAiConfig,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatform = () => {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
};
