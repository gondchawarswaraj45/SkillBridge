import React, { createContext, useContext, useEffect, useState } from 'react';
import { getPalette, MobilePalette } from '../constants/theme';
import { mobileAiService } from '../services/ai.service';
import { mobileAuthService } from '../services/auth.service';
import {
  MOBILE_STORAGE_KEYS,
  readMobileStorage,
  removeMobileStorage,
  writeMobileStorage,
} from '../services/storage';
import type {
  MobileRole,
  MilestoneLifecycle,
  TaskColumnKey,
  MobileUser,
  MobileJob,
  MobileProposal,
  MobileFreelancerProfileItem,
  MobileContract,
  MobileMilestone,
  MobileTask,
  MobileWorkspaceFile,
  MobileActivity,
  MobileAiRun,
  MobileChatThread,
  MobileChatMessage,
  MobileMeeting,
  MobileTransactionStatus,
  MobileTransaction,
  MobilePaymentMethod,
  MobileReportType,
  MobileReportStatus,
  MobileSecurityReport,
  MobileFlaggedAccount,
  MobileScamAnalysis,
  MobileNotificationCategory,
  MobileNotificationItem,
  MobileNotificationPreferences,
  MobileCalendarEventCategory,
  MobileCalendarEvent,
  MobileReviewItem,
  MobileManagedUser,
  MobileRefundRequest,
  MobileAuditLog,
  MobileDisputeStatus,
  MobileDisputeRecord,
  MobileCategoryItem,
  MobileSkillItem,
  MobileAiConfig,
  MobilePlatformSettings,
  MobileUserSettings,
  MobileSupportTicket,
  MobileSupportChatMsg,
  MobileFreelancerSelfProfile,
  MobileClientSelfProfile,
} from '../types/mobileTypes';
export * from '../types/mobileTypes';
import {
  SEED_JOBS,
  SEED_FREELANCERS,
  SEED_PROPOSALS,
  SEED_CONTRACTS,
  SEED_MILESTONES,
  SEED_TASKS,
  SEED_FILES,
  SEED_ACTIVITIES,
} from '../data/seeds';
interface MobileAppContextValue {
  isDark: boolean;
  palette: MobilePalette;
  toggleTheme: () => void;

  currentUser: MobileUser;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
    preferredRole: MobileRole
  ) => { success: boolean; role?: MobileRole; message?: string };
  register: (payload: {
    name: string;
    email: string;
    role: 'FREELANCER' | 'CLIENT';
    titleOrCompany?: string;
    skills?: string[];
  }) => { success: boolean; message?: string };
  completeOnboarding: (patch: {
    title?: string;
    skills?: string[];
    hourlyRate?: number;
    companyName?: string;
    industry?: string;
    location?: string;
  }) => void;
  markEmailVerified: () => void;
  loginAsync: (
    email: string,
    password: string,
    preferredRole: MobileRole
  ) => Promise<{ success: boolean; role?: MobileRole; message?: string; source?: string }>;
  registerAsync: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'FREELANCER' | 'CLIENT';
    titleOrCompany?: string;
    skills?: string[];
  }) => Promise<{ success: boolean; message?: string }>;
  runAiToolAsync: (
    tool: string,
    prompt: string
  ) => Promise<{ output: string; source: 'LIVE_API' | 'LOCAL_FALLBACK' }>;
  logout: () => void;
  switchRole: (role: 'FREELANCER' | 'CLIENT') => void;

  jobs: MobileJob[];
  savedJobIds: number[];
  toggleSaveJob: (jobId: number) => void;
  postJob: (payload: {
    title: string;
    category: string;
    budget: string;
    type: string;
    duration: string;
    experience: string;
    description: string;
    objectives?: string;
    requirements?: string;
    skills: string[];
    status?: MobileJob['status'];
  }) => number;
  updateJobStatus: (jobId: number, status: MobileJob['status']) => void;
  deleteJob: (jobId: number) => void;

  proposals: MobileProposal[];
  submitProposal: (payload: {
    jobId: number;
    coverLetter: string;
    proposedBudget: number;
    duration: string;
  }) => void;
  withdrawProposal: (proposalId: string) => void;
  updateProposalStatus: (
    proposalId: string,
    status: MobileProposal['status'],
    clientResponse?: string
  ) => void;

  freelancers: MobileFreelancerProfileItem[];
  savedFreelancerIds: number[];
  compareFreelancerIds: number[];
  toggleSaveFreelancer: (id: number) => void;
  toggleCompareFreelancer: (id: number) => void;
  invitedFreelancerIds: number[];
  inviteFreelancer: (id: number) => void;

  myProfile: {
    fullName: string;
    title: string;
    bio: string;
    hourlyRate: number;
    experienceYears: number;
    location: string;
    availability: 'AVAILABLE' | 'BUSY' | 'NOT_LOOKING';
    skills: string[];
    resumeFileName: string;
    githubUrl: string;
    portfolio: { id: string; title: string; summary: string; url: string }[];
  };
  updateMyProfile: (patch: Partial<MobileAppContextValue['myProfile']>) => void;
  addPortfolioItem: (title: string, summary: string, url: string) => void;
  deletePortfolioItem: (id: string) => void;

  clientProfile: {
    contactName: string;
    companyName: string;
    industry: string;
    companySize: string;
    website: string;
    location: string;
    description: string;
  };
  updateClientProfile: (patch: Partial<MobileAppContextValue['clientProfile']>) => void;

  contracts: MobileContract[];
  createCustomContract: (payload: {
    title: string;
    freelancerId: string;
    freelancerName: string;
    proposalId?: string;
    totalBudget: number;
    dueDate: string;
    milestones: { title: string; amount: number; duration: string }[];
  }) => number;
  completeContract: (contractId: number, rating: number, comment: string) => void;

  milestones: MobileMilestone[];
  fundMilestone: (contractId: number, num: number) => void;
  startMilestone: (contractId: number, num: number) => void;
  addMilestone: (
    contractId: number,
    payload: { title: string; description: string; amount: number; date: string }
  ) => void;
  submitMilestoneWork: (
    contractId: number,
    num: number,
    payload: { description: string; githubUrl: string; liveDemoUrl: string; files: string[] }
  ) => void;
  requestMilestoneRevision: (
    contractId: number,
    num: number,
    notes: string,
    deadline: string
  ) => void;
  resubmitMilestoneWork: (
    contractId: number,
    num: number,
    payload: { description: string; githubUrl: string; files: string[] }
  ) => void;
  approveMilestone: (contractId: number, num: number) => void;
  addMilestoneComment: (contractId: number, num: number, text: string) => void;

  tasks: MobileTask[];
  moveTask: (taskId: string, column: TaskColumnKey) => void;
  addTask: (payload: {
    contractId: number;
    title: string;
    description: string;
    priority: MobileTask['priority'];
    milestone: string;
    dueDate: string;
  }) => void;
  addTaskComment: (taskId: string, text: string) => void;
  deleteTask: (taskId: string) => void;

  workspaceFiles: MobileWorkspaceFile[];
  uploadWorkspaceFile: (contractId: number, name: string, size: string, category: string) => void;
  deleteWorkspaceFile: (fileId: string) => void;

  workspaceActivities: MobileActivity[];

  aiHistory: MobileAiRun[];
  runAiTool: (tool: string, prompt: string) => string;

  chatThreads: MobileChatThread[];
  messages: MobileChatMessage[];
  sendMessage: (
    threadId: string,
    content: string,
    extra?: { attachmentName?: string; attachmentType?: MobileChatMessage['attachmentType']; replyTo?: { senderName: string; content: string } }
  ) => void;
  toggleMessageReaction: (msgId: string, emoji: string) => void;
  deleteMessage: (msgId: string) => void;

  meetings: MobileMeeting[];
  scheduleMeeting: (payload: {
    title: string;
    participantName: string;
    contractId: number;
    scheduledFor: string;
    duration: string;
  }) => string;
  updateMeetingStatus: (id: string, status: MobileMeeting['status'], rescheduleTo?: string) => void;
  generateMeetingSummary: (id: string) => void;
  createTasksFromMeetingSummary: (id: string) => number;

  transactions: MobileTransaction[];
  paymentMethods: MobilePaymentMethod[];
  processMilestonePayment: (
    contractId: number,
    milestoneNum: number,
    paymentMethodLabel: string,
    outcome?: 'SUCCESS' | 'FAIL'
  ) => { ok: boolean; transactionId: string; invoiceNumber: string; error?: string };
  requestWithdrawal: (amount: number, methodLabel: string) => string | null;
  addPaymentMethod: (payload: Omit<MobilePaymentMethod, 'id' | 'verified'>) => void;
  removePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;

  securityReports: MobileSecurityReport[];
  flaggedAccounts: MobileFlaggedAccount[];
  analyzeProjectScamRisk: (
    description: string,
    requirements: string,
    budget: number,
    verifiedClient: boolean
  ) => MobileScamAnalysis;
  submitSecurityReport: (payload: {
    reportType: MobileReportType;
    targetType: MobileSecurityReport['targetType'];
    targetName: string;
    description: string;
    evidenceFiles: string[];
  }) => string;
  updateSecurityReportStatus: (
    reportId: string,
    status: MobileReportStatus,
    resolutionNotes?: string
  ) => void;
  suspendFlaggedAccount: (id: string) => void;
  dismissFlaggedAccount: (id: string) => void;

  calendarEvents: MobileCalendarEvent[];
  addCalendarEvent: (payload: Omit<MobileCalendarEvent, 'id'>) => string;
  deleteCalendarEvent: (id: string) => void;

  notifications: MobileNotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  notificationPrefs: MobileNotificationPreferences;
  updateNotificationPrefs: (patch: Partial<MobileNotificationPreferences>) => void;

  reviewsList: MobileReviewItem[];
  submitReview: (payload: Omit<MobileReviewItem, 'id' | 'createdAt' | 'reviewerName'>) => string;

  managedUsers: MobileManagedUser[];
  toggleManagedUserStatus: (id: string) => void;
  verifyManagedUser: (id: string) => void;
  deleteManagedUser: (id: string) => void;
  refundRequests: MobileRefundRequest[];
  approveWithdrawalMobile: (txnId: string) => void;
  rejectWithdrawalMobile: (txnId: string) => void;
  processRefundMobile: (refundId: string, decision: 'APPROVED' | 'REJECTED') => void;
  auditLogs: MobileAuditLog[];
  addAuditLog: (action: string, target: string, details: string) => void;

  disputesList: MobileDisputeRecord[];
  resolveDisputeMobile: (
    id: string,
    decision: 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT'
  ) => void;
  deleteReviewMobile: (reviewId: string) => void;
  categoriesList: MobileCategoryItem[];
  addCategoryMobile: (name: string) => void;
  toggleCategoryMobile: (id: string) => void;
  deleteCategoryMobile: (id: string) => void;
  skillsList: MobileSkillItem[];
  addSkillMobile: (name: string, category: string) => void;
  deleteSkillMobile: (id: string) => void;
  mergeSkillsMobile: (sourceId: string, targetId: string) => void;
  aiConfig: MobileAiConfig;
  updateAiConfigMobile: (patch: Partial<MobileAiConfig>) => void;
  platformSettings: MobilePlatformSettings;
  updatePlatformSettingsMobile: (patch: Partial<MobilePlatformSettings>) => void;

  userSettings: MobileUserSettings;
  updateUserSettingsMobile: (patch: Partial<MobileUserSettings>) => void;
  deleteAccountMobile: () => void;
  supportTickets: MobileSupportTicket[];
  createSupportTicketMobile: (category: string, subject: string, description: string) => string;
  replySupportTicketMobile: (ticketId: string, text: string) => void;
  supportChatMsgs: MobileSupportChatMsg[];
  sendSupportChatMobile: (text: string) => void;
}
const MobileAppContext = createContext<MobileAppContextValue | undefined>(undefined);

export const MobileAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<MobileUser>({
    id: 'user-swaraj',
    name: 'Swaraj Gondchawar',
    email: 'swaraj@example.com',
    role: 'FREELANCER',
    balance: 24850,
    escrowLocked: 2700,
    verified: true,
    onboardingCompleted: true,
  });

  const [jobs, setJobs] = useState<MobileJob[]>(SEED_JOBS);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const savedTheme = await readMobileStorage<boolean>(MOBILE_STORAGE_KEYS.THEME_DARK, false);
      const savedSession = await readMobileStorage<MobileUser | null>(
        MOBILE_STORAGE_KEYS.AUTH_SESSION,
        null
      );
      if (!mounted) return;
      setIsDark(savedTheme);
      if (savedSession) {
        setCurrentUser(savedSession);
        setIsAuthenticated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    void writeMobileStorage(MOBILE_STORAGE_KEYS.THEME_DARK, isDark);
  }, [isDark]);

  useEffect(() => {
    if (isAuthenticated) {
      void writeMobileStorage(MOBILE_STORAGE_KEYS.AUTH_SESSION, currentUser);
    }
  }, [isAuthenticated, currentUser]);
  const [savedJobIds, setSavedJobIds] = useState<number[]>([1]);
  const [proposals, setProposals] = useState<MobileProposal[]>(SEED_PROPOSALS);
  const [freelancers] = useState<MobileFreelancerProfileItem[]>(SEED_FREELANCERS);
  const [savedFreelancerIds, setSavedFreelancerIds] = useState<number[]>([101]);
  const [compareFreelancerIds, setCompareFreelancerIds] = useState<number[]>([101, 102]);
  const [invitedFreelancerIds, setInvitedFreelancerIds] = useState<number[]>([]);
  const [contracts, setContracts] = useState<MobileContract[]>(SEED_CONTRACTS);
  const [milestones, setMilestones] = useState<MobileMilestone[]>(SEED_MILESTONES);
  const [tasks, setTasks] = useState<MobileTask[]>(SEED_TASKS);
  const [workspaceFiles, setWorkspaceFiles] = useState<MobileWorkspaceFile[]>(SEED_FILES);
  const [workspaceActivities, setWorkspaceActivities] = useState<MobileActivity[]>(SEED_ACTIVITIES);
  const [aiHistory, setAiHistory] = useState<MobileAiRun[]>([]);
  const [chatThreads, setChatThreads] = useState<MobileChatThread[]>([
    {
      id: 'thread-1',
      participantName: 'Marcus Vance',
      company: 'Apex Financial Labs',
      roleLabel: 'Client',
      status: 'online',
      contractId: 1,
      lastTime: '10:20 AM',
      unreadCount: 1,
    },
    {
      id: 'thread-2',
      participantName: 'Elena Rostova',
      company: 'HealthSync Global',
      roleLabel: 'Client',
      status: 'busy',
      contractId: 2,
      lastTime: 'Yesterday',
      unreadCount: 0,
    },
  ]);
  const [messages, setMessages] = useState<MobileChatMessage[]>([
    {
      id: 'MMSG-1',
      threadId: 'thread-1',
      senderName: 'Marcus Vance',
      content: 'Hi Swaraj, we reviewed Milestone 1 deliverables. Everything looks crisp!',
      attachmentName: 'Architecture_Signoff.pdf',
      attachmentType: 'DOCUMENT',
      reactions: ['👍', '🚀'],
      timestamp: '10:14 AM',
      isMe: false,
    },
    {
      id: 'MMSG-2',
      threadId: 'thread-1',
      senderName: 'Swaraj Gondchawar',
      content: 'Thanks Marcus! Wrapping up Milestone 2 JWT security and migration scripts.',
      reactions: ['❤️'],
      timestamp: '10:18 AM',
      isMe: true,
    },
  ]);
  const [meetings, setMeetings] = useState<MobileMeeting[]>([
    {
      id: 'MMTG-1',
      title: 'Enterprise Fintech Architecture Sync',
      roomCode: 'apex-sync-4029',
      participantName: 'Marcus Vance',
      contractId: 1,
      scheduledFor: 'Live Now',
      duration: '45 mins',
      status: 'LIVE',
    },
    {
      id: 'MMTG-2',
      title: 'Milestone 2 JWT & API Review',
      roomCode: 'sb-sec-2041',
      participantName: 'Swaraj Bidkar',
      contractId: 1,
      scheduledFor: 'Tomorrow, 3:00 PM',
      duration: '30 mins',
      status: 'UPCOMING',
    },
    {
      id: 'MMTG-3',
      title: 'Offline Sync Kickoff Session',
      roomCode: 'health-1094',
      participantName: 'Elena Rostova',
      contractId: 2,
      scheduledFor: 'Nov 01 · 2:00 PM',
      duration: '60 mins',
      status: 'ENDED',
      aiSummary: {
        summary: 'Aligned on Expo SDK 52 routing modules and offline SQLite mutation sync queue.',
        decisions: ['Approve hybrid tabs + stack router', 'Lock $1,200 Milestone 1 escrow'],
        actionItems: [
          { id: 'MAI-1', title: 'Add offline SQLite conflict unit tests', assignee: 'Swaraj Gondchawar', deadline: 'Nov 12' },
          { id: 'MAI-2', title: 'Share HIPAA review checklist', assignee: 'Elena Rostova', deadline: 'Nov 14' },
        ],
        tasksCreated: false,
      },
    },
  ]);

  const [transactions, setTransactions] = useState<MobileTransaction[]>([
    {
      id: 'TXN-9041',
      title: 'Milestone #1 Escrow Release',
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      contractId: 1,
      milestoneNum: 1,
      milestoneTitle: 'Phase 1: Database Schema & Auth Architecture',
      type: 'MILESTONE_RELEASE',
      amount: 1800,
      fee: 90,
      netAmount: 1710,
      status: 'RELEASED',
      date: 'Nov 03, 2026',
      party: 'Apex Financial Labs',
      paymentMethod: 'SkillBridge Escrow Ledger',
      invoiceNumber: 'INV-2026-9041',
      notes: 'Approved upon architecture and JWT integration sign-off.',
    },
    {
      id: 'TXN-9040',
      title: 'Escrow Deposit — Milestone #2',
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      contractId: 1,
      milestoneNum: 2,
      milestoneTitle: 'Phase 2: Escrow APIs & React/Expo Dashboards',
      type: 'ESCROW_FUND',
      amount: 2100,
      fee: 63,
      netAmount: 2100,
      status: 'LOCKED',
      date: 'Nov 04, 2026',
      party: 'Apex Financial Labs',
      paymentMethod: 'Visa Corporate •••• 4242',
      invoiceNumber: 'INV-2026-9040',
      notes: 'Held securely in Milestone Escrow until deliverable approval.',
    },
    {
      id: 'TXN-9038',
      title: 'Freelancer Bank Payout',
      projectTitle: 'Wallet Withdrawal',
      type: 'WITHDRAWAL',
      amount: 3200,
      fee: 0,
      netAmount: 3200,
      status: 'COMPLETED',
      date: 'Oct 28, 2026',
      party: 'HDFC Bank Account •••• 8812',
      paymentMethod: 'IMPS / Bank Transfer',
      invoiceNumber: 'WDR-2026-9038',
      notes: 'Settled to primary verified bank account.',
    },
    {
      id: 'TXN-9035',
      title: 'Escrow Hold — Offline Sync Module',
      projectTitle: 'Cross-Platform React Native Telehealth App (Expo)',
      contractId: 2,
      milestoneNum: 1,
      milestoneTitle: 'Phase 1: Offline SQLite Engine',
      type: 'ESCROW_FUND',
      amount: 1200,
      fee: 36,
      netAmount: 1200,
      status: 'LOCKED',
      date: 'Oct 25, 2026',
      party: 'HealthSync Global',
      paymentMethod: 'HDFC Bank Account •••• 8812',
      invoiceNumber: 'INV-2026-9035',
    },
    {
      id: 'TXN-9029',
      title: 'Express Payout Request',
      projectTitle: 'Wallet Withdrawal',
      type: 'WITHDRAWAL',
      amount: 950,
      fee: 10,
      netAmount: 940,
      status: 'PENDING',
      date: 'Nov 05, 2026',
      party: 'UPI •••• okicici',
      paymentMethod: 'Instant UPI Payout',
      invoiceNumber: 'WDR-2026-9029',
      notes: 'Clearing bank compliance review (1 business day).',
    },
  ]);

  const [paymentMethods, setPaymentMethods] = useState<MobilePaymentMethod[]>([
    {
      id: 'PM-1',
      type: 'CARD',
      label: 'Visa Corporate Platinum',
      last4: '4242',
      sublabel: 'Exp 09/2028 · Auto-Escrow Enabled',
      isDefault: true,
      verified: true,
    },
    {
      id: 'PM-2',
      type: 'BANK',
      label: 'HDFC Bank Checking',
      last4: '8812',
      sublabel: 'NEFT / IMPS Settlement · Zero Payout Fee',
      isDefault: false,
      verified: true,
    },
    {
      id: 'PM-3',
      type: 'UPI',
      label: 'Primary UPI ID',
      last4: 'okicici',
      sublabel: 'swaraj@okicici · Instant Transfer',
      isDefault: false,
      verified: true,
    },
  ]);

  const [securityReports, setSecurityReports] = useState<MobileSecurityReport[]>([
    {
      id: 'RPT-4019',
      reportType: 'OFF_PLATFORM_PAYMENT',
      targetType: 'USER',
      targetName: 'CrypticSolutions Ltd',
      reporterName: 'Swaraj Gondchawar',
      reporterRole: 'FREELANCER',
      description: 'Requested Telegram switch and external crypto transfer before funding escrow.',
      evidenceFiles: ['telegram_screenshot.png'],
      aiRiskScore: 88,
      aiSeverity: 'HIGH',
      status: 'UNDER_REVIEW',
      resolutionNotes: 'Trust & Safety analyst inspecting chat log.',
      submittedAt: 'Nov 04, 2026',
    },
    {
      id: 'RPT-4012',
      reportType: 'PLAGIARISM',
      targetType: 'USER',
      targetName: 'DevMaster99',
      reporterName: 'Apex Financial Labs',
      reporterRole: 'CLIENT',
      description: 'Cloned banking template repositories without attribution.',
      evidenceFiles: ['repo_diff.txt'],
      aiRiskScore: 64,
      aiSeverity: 'MEDIUM',
      status: 'ACTION_TAKEN',
      resolutionNotes: 'Warning issued & spoofed repo hidden.',
      submittedAt: 'Oct 29, 2026',
    },
  ]);

  const [flaggedAccounts, setFlaggedAccounts] = useState<MobileFlaggedAccount[]>([
    {
      id: 'USR-8941',
      user: 'CrypticSolutions Ltd',
      role: 'Client',
      riskLevel: 'HIGH',
      reason: 'Suspicious off-platform payment solicitation in chat messages.',
      aiConfidence: '96% AI Confidence',
      status: 'ACTIVE',
      date: '10 mins ago',
    },
    {
      id: 'USR-8930',
      user: 'DevMaster99',
      role: 'Freelancer',
      riskLevel: 'MEDIUM',
      reason: 'Duplicate portfolio GitHub repos detected across accounts.',
      aiConfidence: '88% AI Confidence',
      status: 'ACTIVE',
      date: '35 mins ago',
    },
  ]);

  const [managedUsers, setManagedUsers] = useState<MobileManagedUser[]>([
    {
      id: 'user-swaraj',
      name: 'Swaraj Gondchawar',
      email: 'swaraj@example.com',
      role: 'FREELANCER',
      status: 'ACTIVE',
      verified: true,
      location: 'Pune, India',
      joinedAt: 'Jan 12, 2026',
      totalVolume: '$24,850',
    },
    {
      id: 'user-apex',
      name: 'Marcus Vance (Apex Labs)',
      email: 'hiring@apexlabs.com',
      role: 'CLIENT',
      status: 'ACTIVE',
      verified: true,
      location: 'New York, USA',
      joinedAt: 'Mar 04, 2026',
      totalVolume: '$54,200',
    },
    {
      id: 'USR-8941',
      name: 'CrypticSolutions Ltd',
      email: 'ops@crypticsolutions.example',
      role: 'CLIENT',
      status: 'PENDING_VERIFICATION',
      verified: false,
      location: 'Unknown (Proxy)',
      joinedAt: 'Nov 01, 2026',
      totalVolume: '$0',
    },
    {
      id: 'USR-8892',
      name: 'DevMaster99',
      email: 'devmaster99@example.com',
      role: 'FREELANCER',
      status: 'SUSPENDED',
      verified: false,
      location: 'London, UK',
      joinedAt: 'Aug 19, 2026',
      totalVolume: '$1,250',
      suspensionReason: 'Duplicate cloned GitHub repositories reported.',
    },
  ]);

  const [refundRequests, setRefundRequests] = useState<MobileRefundRequest[]>([
    {
      id: 'REF-501',
      transactionId: 'TXN-9035',
      projectTitle: 'Cross-Platform React Native Telehealth App',
      clientName: 'HealthSync Global',
      amount: 600,
      reason: 'Mutual partial scope reduction requested.',
      status: 'PENDING',
      requestedAt: 'Nov 04, 2026',
    },
  ]);

  const [auditLogs, setAuditLogs] = useState<MobileAuditLog[]>([
    {
      id: 'AUD-101',
      actor: 'Super Admin',
      action: 'VERIFICATION_APPROVED',
      target: 'Swaraj Gondchawar',
      details: 'Approved KYC identity documents.',
      timestamp: 'Nov 03 · 14:22',
    },
    {
      id: 'AUD-102',
      actor: 'AI Fraud Guard',
      action: 'ANOMALY_FLAGGED',
      target: 'CrypticSolutions Ltd',
      details: '96% confidence off-platform payment alert.',
      timestamp: 'Nov 03 · 18:05',
    },
  ]);

  const [disputesList, setDisputesList] = useState<MobileDisputeRecord[]>([
    {
      id: 'DSP-301',
      contractId: 2,
      projectTitle: 'Cross-Platform React Native Telehealth App (Expo)',
      clientName: 'HealthSync Global',
      freelancerName: 'Swaraj Gondchawar',
      amountDisputed: 1200,
      reason: 'Offline SQLite conflict UI scope clarification.',
      clientStatement: 'Requested multi-role merge UI under Milestone 1.',
      freelancerStatement: 'Signed spec covered offline sync queue only.',
      status: 'OPEN',
    },
    {
      id: 'DSP-298',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      clientName: 'Apex Financial Labs',
      freelancerName: 'Mayur Shinde',
      amountDisputed: 900,
      reason: 'Latency SLA tuning verified on staging.',
      clientStatement: 'Query latency initially 450ms.',
      freelancerStatement: 'Indexed MySQL tables to 62ms.',
      status: 'RESOLVED',
      decisionSummary: '100% Released to Freelancer',
    },
  ]);

  const [categoriesList, setCategoriesList] = useState<MobileCategoryItem[]>([
    { id: 'web-dev', name: 'Web Development', active: true, projectsCount: 42 },
    { id: 'mobile-dev', name: 'Mobile Development', active: true, projectsCount: 28 },
    { id: 'ai-ml', name: 'AI & Machine Learning', active: true, projectsCount: 36 },
    { id: 'ui-ux', name: 'UI/UX Design', active: true, projectsCount: 31 },
  ]);

  const [skillsList, setSkillsList] = useState<MobileSkillItem[]>([
    { id: 'sk-1', name: 'React', category: 'Web Development', usageCount: 412 },
    { id: 'sk-2', name: 'ReactJS', category: 'Web Development', usageCount: 64 },
    { id: 'sk-3', name: 'Spring Boot', category: 'Web Development', usageCount: 264 },
    { id: 'sk-4', name: 'React Native', category: 'Mobile Development', usageCount: 189 },
  ]);

  const [aiConfig, setAiConfig] = useState<MobileAiConfig>({
    enableMatching: true,
    enableScamDetection: true,
    enableResumeAnalyzer: true,
    enableProposalAssistant: true,
    enableMeetingSummaries: true,
    modelTier: 'gemini-2.5-flash',
    dailyLimit: 50,
  });

  const [platformSettings, setPlatformSettings] = useState<MobilePlatformSettings>({
    platformName: 'SkillBridge',
    freelancerFeePercent: 10,
    clientFeePercent: 3,
    allowRegistration: true,
    maintenanceMode: false,
  });

  const [userSettings, setUserSettings] = useState<MobileUserSettings>({
    phone: '+91 98230 00412',
    location: 'Pune, India',
    twoFactorEnabled: false,
    publicProfile: true,
    searchIndexing: true,
    onlineStatus: true,
    language: 'en',
    githubConnected: true,
    linkedinConnected: true,
    googleCalendarConnected: true,
  });

  const [supportTickets, setSupportTickets] = useState<MobileSupportTicket[]>([
    {
      id: 'TKT-701',
      category: 'PAYMENTS_ESCROW',
      subject: 'Clarify IMPS bank clearance SLA',
      description: 'Verifying settlement turnaround on WDR-2026-9038.',
      status: 'IN_PROGRESS',
      createdAt: 'Nov 04, 2026',
      messages: [
        {
          id: 'TM-1',
          senderName: 'SkillBridge Billing Concierge',
          text: 'Verified payouts settle in 4-24 business hours.',
          time: '10:28 AM',
        },
      ],
    },
  ]);

  const [supportChatMsgs, setSupportChatMsgs] = useState<MobileSupportChatMsg[]>([
    {
      id: 'SC-1',
      senderName: 'Aria · Concierge',
      text: 'Welcome to SkillBridge Mobile Support! Ask anything about escrow, AI tools, or account security.',
      isMe: false,
      time: 'Now',
    },
  ]);

  const [calendarEvents, setCalendarEvents] = useState<MobileCalendarEvent[]>([
    {
      id: 'EVT-101',
      title: 'Architecture & Escrow Sync',
      category: 'MEETING',
      date: '2026-12-16',
      time: '03:00 PM',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      description: 'Review Milestone 2 JWT APIs and mobile escrow views.',
    },
    {
      id: 'EVT-102',
      title: 'Milestone #2 Deliverable Due',
      category: 'MILESTONE_DEADLINE',
      date: '2026-12-18',
      time: '06:00 PM',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      description: 'Submit Milestone #2 staging build and test logs.',
    },
    {
      id: 'EVT-104',
      title: 'Escrow Payout Settlement ($2,100)',
      category: 'PAYMENT_DATE',
      date: '2026-12-20',
      time: '11:00 AM',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      description: 'Scheduled release from SkillBridge Milestone Escrow.',
    },
  ]);

  const [notifications, setNotifications] = useState<MobileNotificationItem[]>([
    {
      id: 'NOTIF-1',
      category: 'PROPOSALS',
      title: 'Proposal Shortlisted',
      description: 'Apex Financial Labs shortlisted your proposal.',
      timestamp: '10 mins ago',
      read: false,
    },
    {
      id: 'NOTIF-2',
      category: 'PAYMENTS',
      title: 'Milestone Escrow Funded',
      description: '$1,500.00 locked into Milestone 2 vault.',
      timestamp: '1 hour ago',
      read: false,
    },
    {
      id: 'NOTIF-3',
      category: 'MEETINGS',
      title: 'Upcoming Architecture Sync',
      description: 'Sync with Marcus Vance starts at 3:00 PM.',
      timestamp: '3 hours ago',
      read: true,
    },
    {
      id: 'NOTIF-4',
      category: 'SYSTEM',
      title: 'AI Career Match Update',
      description: '3 new Spring Boot + Expo matches available.',
      timestamp: 'Yesterday',
      read: true,
    },
  ]);

  const [notificationPrefs, setNotificationPrefs] = useState<MobileNotificationPreferences>({
    emailNotifications: true,
    inAppNotifications: true,
    projectUpdates: true,
    paymentUpdates: true,
    messageAlerts: true,
    meetingReminders: true,
    marketingNotifications: false,
  });

  const [reviewsList, setReviewsList] = useState<MobileReviewItem[]>([
    {
      id: 'REV-201',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      targetRole: 'FREELANCER',
      recipientName: 'Swaraj Gondchawar',
      reviewerName: 'Apex Financial Labs',
      overallRating: 5,
      communicationRating: 5,
      workQualityRating: 5,
      timelinessRating: 5,
      professionalismRating: 5,
      feedback: 'Exceptional architectural clarity and fast Milestone 1 delivery.',
      createdAt: 'Nov 03, 2026',
    },
    {
      id: 'REV-203',
      contractId: 1,
      projectTitle: 'Senior Full-Stack Java (Spring Boot) & React Platform Architect',
      targetRole: 'CLIENT',
      recipientName: 'Apex Financial Labs',
      reviewerName: 'Swaraj Gondchawar',
      overallRating: 5,
      communicationRating: 5,
      workQualityRating: 5,
      timelinessRating: 5,
      professionalismRating: 5,
      feedback: 'Clear milestone requirements and prompt escrow funding.',
      createdAt: 'Nov 04, 2026',
    },
  ]);

  const [myProfile, setMyProfile] = useState<MobileAppContextValue['myProfile']>({
    fullName: 'Swaraj Gondchawar',
    title: 'Senior Full-Stack Java & React / Expo Engineer',
    bio: 'Building resilient cloud backends and sleek mobile experiences with Spring Boot, React Native, and TypeScript.',
    hourlyRate: 75,
    experienceYears: 5,
    location: 'Pune, India (Remote)',
    availability: 'AVAILABLE',
    skills: ['Java', 'Spring Boot', 'React', 'React Native', 'TypeScript', 'MySQL'],
    resumeFileName: 'Swaraj_Gondchawar_Resume_2026.pdf',
    githubUrl: 'https://github.com/gondchawarswaraj45',
    portfolio: [
      {
        id: 'PF-1',
        title: 'SkillBridge Escrow Platform',
        summary: 'Full-stack marketplace with milestone escrow and AI compatibility scoring.',
        url: 'https://github.com/gondchawarswaraj45/SkillBridge',
      },
    ],
  });

  const [clientProfile, setClientProfile] = useState({
    contactName: 'Marcus Vance',
    companyName: 'Apex Financial Labs',
    industry: 'Financial Technology (FinTech)',
    companySize: '50-200 Employees',
    website: 'https://apexlabs.example.com',
    location: 'New York, NY',
    description: 'Engineering team partnering with vetted full-stack and mobile specialists under milestone escrow.',
  });

  const appendActivity = (
    contractId: number,
    type: MobileActivity['type'],
    title: string,
    description: string
  ) => {
    const now = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setWorkspaceActivities((prev) => [
      {
        id: `ACT-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        contractId,
        type,
        title,
        description,
        actor: currentUser.name,
        role: currentUser.role,
        timestamp: now,
      },
      ...prev,
    ]);
  };

  const login = (email: string, password: string, preferredRole: MobileRole) => {
    const clean = email.trim().toLowerCase();
    if (!clean || !password) {
      return { success: false, message: 'Enter valid credentials to continue.' };
    }
    if (preferredRole === 'ADMIN') {
      if ((clean === 'admin' || clean === 'admin@skillbridge.dev') && password === 'admin123') {
        setCurrentUser({
          id: 'admin-1',
          name: 'Super Admin',
          email: 'admin@skillbridge.dev',
          role: 'ADMIN',
          balance: 142000,
          escrowLocked: 384500,
          verified: true,
          onboardingCompleted: true,
        });
        setIsAuthenticated(true);
        return { success: true, role: 'ADMIN' as MobileRole };
      }
      return { success: false, message: 'Invalid admin credentials.' };
    }

    setCurrentUser({
      id: preferredRole === 'CLIENT' ? 'client-1' : 'user-swaraj',
      name: preferredRole === 'CLIENT' ? clientProfile.companyName : myProfile.fullName,
      email: clean,
      role: preferredRole,
      balance: preferredRole === 'CLIENT' ? 54200 : 24850,
      escrowLocked: 2700,
      verified: true,
      onboardingCompleted: true,
    });
    setIsAuthenticated(true);
    return { success: true, role: preferredRole };
  };

  const register = (payload: {
    name: string;
    email: string;
    role: 'FREELANCER' | 'CLIENT';
    titleOrCompany?: string;
    skills?: string[];
  }) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (cleanEmail === 'admin' || cleanEmail === 'admin@skillbridge.dev') {
      return { success: false, message: 'Admin accounts cannot be created via public registration.' };
    }
    setCurrentUser({
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: payload.name.trim(),
      email: cleanEmail,
      role: payload.role,
      balance: payload.role === 'CLIENT' ? 10000 : 0,
      escrowLocked: 0,
      verified: false,
      onboardingCompleted: false,
    });
    if (payload.role === 'FREELANCER') {
      setMyProfile((prev) => ({
        ...prev,
        fullName: payload.name.trim(),
        title: payload.titleOrCompany || prev.title,
        skills: payload.skills && payload.skills.length > 0 ? payload.skills : prev.skills,
      }));
    } else {
      setClientProfile((prev) => ({
        ...prev,
        contactName: payload.name.trim(),
        companyName: payload.titleOrCompany || prev.companyName,
      }));
    }
    setIsAuthenticated(true);
    return { success: true };
  };

  const completeOnboarding = (patch: {
    title?: string;
    skills?: string[];
    hourlyRate?: number;
    companyName?: string;
    industry?: string;
    location?: string;
  }) => {
    setCurrentUser((prev) => ({ ...prev, onboardingCompleted: true, verified: true }));
    if (currentUser.role === 'FREELANCER') {
      setMyProfile((prev) => ({
        ...prev,
        title: patch.title || prev.title,
        skills: patch.skills?.length ? patch.skills : prev.skills,
        hourlyRate: patch.hourlyRate ?? prev.hourlyRate,
        location: patch.location || prev.location,
      }));
    } else {
      setClientProfile((prev) => ({
        ...prev,
        companyName: patch.companyName || prev.companyName,
        industry: patch.industry || prev.industry,
        location: patch.location || prev.location,
      }));
    }
  };

  const switchRole = (role: 'FREELANCER' | 'CLIENT') => {
    setCurrentUser((prev) => ({
      ...prev,
      role,
      name: role === 'CLIENT' ? clientProfile.companyName : myProfile.fullName,
    }));
  };

  const loginAsync = async (
    email: string,
    password: string,
    preferredRole: MobileRole
  ): Promise<{ success: boolean; role?: MobileRole; message?: string; source?: string }> => {
    if (preferredRole === 'ADMIN') {
      return login(email, password, preferredRole);
    }
    try {
      const res = await mobileAuthService.login(
        { email: email.trim(), password, preferredRole },
        () => {
          const localRes = login(email, password, preferredRole);
          if (!localRes.success) {
            throw new Error(localRes.message || 'Authentication failed.');
          }
          return {
            accessToken: `demo-jwt-${preferredRole.toLowerCase()}`,
            user: {
              email: email.trim().toLowerCase(),
              role: localRes.role || preferredRole,
            },
          };
        }
      );
      if (res.source === 'LIVE_API') {
        const u = res.data.user;
        const resolvedRole = u.role || preferredRole;
        setCurrentUser({
          id: String(u.id || `user-${Date.now()}`),
          name:
            u.fullName ||
            u.name ||
            (resolvedRole === 'CLIENT' ? clientProfile.companyName : myProfile.fullName),
          email: u.email,
          role: resolvedRole,
          balance: u.balance ?? (resolvedRole === 'CLIENT' ? 54200 : 24850),
          escrowLocked: u.escrowLocked ?? 2700,
          verified: u.verified ?? true,
          onboardingCompleted: u.onboardingCompleted ?? true,
        });
        setIsAuthenticated(true);
      }
      return {
        success: true,
        role: res.data.user.role || preferredRole,
        source: res.source,
      };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Authentication failed.',
      };
    }
  };

  const registerAsync = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'FREELANCER' | 'CLIENT';
    titleOrCompany?: string;
    skills?: string[];
  }): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await mobileAuthService.register(
        {
          fullName: payload.name,
          email: payload.email,
          password: payload.password,
          role: payload.role,
          titleOrCompany: payload.titleOrCompany,
          skills: payload.skills,
        },
        () => {
          const localRes = register(payload);
          if (!localRes.success) {
            throw new Error(localRes.message || 'Could not register.');
          }
          return {
            accessToken: `demo-jwt-${payload.role.toLowerCase()}`,
            user: {
              email: payload.email.trim().toLowerCase(),
              role: payload.role,
              name: payload.name.trim(),
            },
          };
        }
      );
      if (res.source === 'LIVE_API') {
        const u = res.data.user;
        setCurrentUser({
          id: String(u.id || `USR-${Date.now().toString().slice(-4)}`),
          name: u.fullName || u.name || payload.name.trim(),
          email: u.email,
          role: payload.role,
          balance: payload.role === 'CLIENT' ? 10000 : 0,
          escrowLocked: 0,
          verified: false,
          onboardingCompleted: false,
        });
        setIsAuthenticated(true);
      }
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Registration error.',
      };
    }
  };

  const toggleSaveJob = (jobId: number) => {
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const postJob = (payload: {
    title: string;
    category: string;
    budget: string;
    type: string;
    duration: string;
    experience: string;
    description: string;
    objectives?: string;
    requirements?: string;
    skills: string[];
    status?: MobileJob['status'];
  }) => {
    const id = Date.now();
    const newJob: MobileJob = {
      id,
      title: payload.title,
      client: clientProfile.companyName,
      clientRating: 4.95,
      clientSpent: '$54k+ spent',
      budget: payload.budget,
      type: payload.type,
      duration: payload.duration,
      experience: payload.experience,
      matchScore: 95,
      postedTime: 'Just now',
      proposalsCount: 0,
      status: payload.status || 'OPEN',
      category: payload.category,
      description: payload.description,
      objectives: payload.objectives,
      requirements: payload.requirements,
      skills: payload.skills,
    };
    setJobs((prev) => [newJob, ...prev]);
    return id;
  };

  const updateJobStatus = (jobId: number, status: MobileJob['status']) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
  };

  const deleteJob = (jobId: number) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  const submitProposal = (payload: {
    jobId: number;
    coverLetter: string;
    proposedBudget: number;
    duration: string;
  }) => {
    const job = jobs.find((j) => j.id === payload.jobId);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const newProposal: MobileProposal = {
      id: `PROP-${Date.now().toString().slice(-4)}`,
      jobId: payload.jobId,
      jobTitle: job?.title || 'Project Listing',
      clientName: job?.client || 'Client',
      freelancerId: currentUser.id,
      freelancerName: myProfile.fullName,
      coverLetter: payload.coverLetter,
      proposedBudget: payload.proposedBudget,
      duration: payload.duration,
      status: 'SUBMITTED',
      submittedAt: today,
      clientViewed: false,
      milestonesPlan: [
        { title: 'Phase 1: Architecture & Kickoff', amount: Math.round(payload.proposedBudget * 0.35), duration: 'Week 1' },
        { title: 'Phase 2: Delivery & Sign-Off', amount: Math.round(payload.proposedBudget * 0.65), duration: payload.duration },
      ],
    };
    setProposals((prev) => [newProposal, ...prev]);
    setJobs((prev) =>
      prev.map((j) => (j.id === payload.jobId ? { ...j, proposalsCount: j.proposalsCount + 1 } : j))
    );
  };

  const withdrawProposal = (proposalId: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, status: 'WITHDRAWN' } : p))
    );
  };

  const updateProposalStatus = (
    proposalId: string,
    status: MobileProposal['status'],
    clientResponse?: string
  ) => {
    const target = proposals.find((p) => p.id === proposalId);
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId
          ? { ...p, status, clientViewed: true, clientResponse: clientResponse ?? p.clientResponse }
          : p
      )
    );
    if (status === 'ACCEPTED' && target) {
      createCustomContract({
        title: target.jobTitle,
        freelancerId: target.freelancerId,
        freelancerName: target.freelancerName,
        proposalId: target.id,
        totalBudget: target.proposedBudget,
        dueDate: 'Dec 20, 2026',
        milestones: target.milestonesPlan,
      });
    }
  };

  const toggleSaveFreelancer = (id: number) => {
    setSavedFreelancerIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCompareFreelancer = (id: number) => {
    setCompareFreelancerIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const inviteFreelancer = (id: number) => {
    setInvitedFreelancerIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const updateMyProfile = (patch: Partial<MobileAppContextValue['myProfile']>) => {
    setMyProfile((prev) => ({ ...prev, ...patch }));
  };

  const addPortfolioItem = (title: string, summary: string, url: string) => {
    setMyProfile((prev) => ({
      ...prev,
      portfolio: [{ id: `PF-${Date.now()}`, title, summary, url }, ...prev.portfolio],
    }));
  };

  const deletePortfolioItem = (id: string) => {
    setMyProfile((prev) => ({
      ...prev,
      portfolio: prev.portfolio.filter((item) => item.id !== id),
    }));
  };

  const updateClientProfile = (patch: Partial<MobileAppContextValue['clientProfile']>) => {
    setClientProfile((prev) => ({ ...prev, ...patch }));
  };

  const createCustomContract = (payload: {
    title: string;
    freelancerId: string;
    freelancerName: string;
    proposalId?: string;
    totalBudget: number;
    dueDate: string;
    milestones: { title: string; amount: number; duration: string }[];
  }) => {
    const newId = Date.now();
    const initialEscrow = payload.milestones[0]?.amount ?? Math.round(payload.totalBudget * 0.3);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const newContract: MobileContract = {
      id: newId,
      title: payload.title,
      clientName: clientProfile.companyName,
      freelancerId: payload.freelancerId,
      freelancerName: payload.freelancerName,
      freelancerRole: 'Contracted Specialist',
      milestoneCurrent: `Milestone 1: ${payload.milestones[0]?.title || 'Kickoff'}`,
      amount: payload.totalBudget,
      escrowLocked: initialEscrow,
      progress: 5,
      status: 'ACTIVE',
      startedAt: today,
      dueDate: payload.dueDate,
      scopeSummary: `Milestone delivery contract for ${payload.title}.`,
      paymentTerms: 'SkillBridge Escrow milestone release on approval.',
    };
    setContracts((prev) => [newContract, ...prev]);

    const newMilestones: MobileMilestone[] = payload.milestones.map((m, i) => ({
      id: `MS-${newId}-${i + 1}`,
      contractId: newId,
      num: i + 1,
      title: m.title,
      amount: m.amount,
      status: i === 0 ? 'FUNDED' : 'PENDING',
      date: `Target: ${m.duration}`,
      description: `Contracted deliverable phase ${i + 1}.`,
      requirements: ['Deliver tested implementation matching contract scope'],
      comments: [],
    }));
    setMilestones((prev) => [...newMilestones, ...prev]);
    appendActivity(newId, 'PROJECT', `Contract Created: ${payload.title}`, `Initial escrow $${initialEscrow} funded.`);
    return newId;
  };

  const completeContract = (contractId: number, rating: number, comment: string) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId
          ? {
              ...c,
              status: 'COMPLETED',
              progress: 100,
              clientReview: { rating, comment, submittedAt: today },
            }
          : c
      )
    );
    appendActivity(contractId, 'PROJECT', 'Project Completed', `Client signed off with ${rating}/5 review.`);
  };

  const fundMilestone = (contractId: number, num: number) => {
    const target = milestones.find((m) => m.contractId === contractId && m.num === num);
    if (!target) return;
    setMilestones((prev) =>
      prev.map((m) => (m.contractId === contractId && m.num === num ? { ...m, status: 'FUNDED' } : m))
    );
    setContracts((prev) =>
      prev.map((c) => (c.id === contractId ? { ...c, escrowLocked: c.escrowLocked + target.amount } : c))
    );
    appendActivity(contractId, 'PAYMENT', `Milestone #${num} Funded ($${target.amount})`, target.title);
  };

  const startMilestone = (contractId: number, num: number) => {
    const target = milestones.find((m) => m.contractId === contractId && m.num === num);
    if (!target) return;
    setMilestones((prev) =>
      prev.map((m) => (m.contractId === contractId && m.num === num ? { ...m, status: 'IN_PROGRESS' } : m))
    );
    appendActivity(contractId, 'MILESTONE', `Milestone #${num} Started`, target.title);
  };

  const addMilestone = (
    contractId: number,
    payload: { title: string; description: string; amount: number; date: string }
  ) => {
    const list = milestones.filter((m) => m.contractId === contractId);
    const nextNum = list.length ? Math.max(...list.map((m) => m.num)) + 1 : 1;
    setMilestones((prev) => [
      ...prev,
      {
        id: `MS-${contractId}-${nextNum}`,
        contractId,
        num: nextNum,
        title: payload.title,
        description: payload.description,
        amount: payload.amount,
        date: payload.date,
        status: 'PENDING',
        requirements: ['Complete milestone deliverables'],
        comments: [],
      },
    ]);
    appendActivity(contractId, 'MILESTONE', `Created Milestone #${nextNum}`, payload.title);
  };

  const submitMilestoneWork = (
    contractId: number,
    num: number,
    payload: { description: string; githubUrl: string; liveDemoUrl: string; files: string[] }
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) =>
        m.contractId === contractId && m.num === num
          ? {
              ...m,
              status: 'UNDER_REVIEW',
              deliverableNotes: payload.description,
              githubUrl: payload.githubUrl,
              liveDemoUrl: payload.liveDemoUrl,
              deliverableFiles: payload.files,
              submittedAt: today,
            }
          : m
      )
    );
    appendActivity(contractId, 'DELIVERABLE', `Milestone #${num} Submitted`, payload.description);
  };

  const requestMilestoneRevision = (
    contractId: number,
    num: number,
    notes: string,
    deadline: string
  ) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.contractId === contractId && m.num === num
          ? { ...m, status: 'REVISION_REQUESTED', revisionNotes: notes, revisionDeadline: deadline }
          : m
      )
    );
    appendActivity(contractId, 'DELIVERABLE', `Revision Requested (Milestone #${num})`, notes);
  };

  const resubmitMilestoneWork = (
    contractId: number,
    num: number,
    payload: { description: string; githubUrl: string; files: string[] }
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) =>
        m.contractId === contractId && m.num === num
          ? {
              ...m,
              status: 'RESUBMITTED',
              deliverableNotes: payload.description,
              githubUrl: payload.githubUrl || m.githubUrl,
              deliverableFiles: payload.files.length ? payload.files : m.deliverableFiles,
              submittedAt: today,
            }
          : m
      )
    );
    appendActivity(contractId, 'DELIVERABLE', `Revised Work Resubmitted (#${num})`, payload.description);
  };

  const approveMilestone = (contractId: number, num: number) => {
    const target = milestones.find((m) => m.contractId === contractId && m.num === num);
    if (!target) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const updated = milestones.map((m) =>
      m.contractId === contractId && m.num === num
        ? { ...m, status: 'COMPLETED' as MilestoneLifecycle, date: `Paid ${today}` }
        : m
    );
    setMilestones(updated);

    const sameContract = updated.filter((m) => m.contractId === contractId);
    const done = sameContract.filter((m) => m.status === 'COMPLETED').length;
    const pct = sameContract.length ? Math.round((done / sameContract.length) * 100) : 100;

    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId
          ? { ...c, progress: pct, escrowLocked: Math.max(0, c.escrowLocked - target.amount) }
          : c
      )
    );
    setCurrentUser((prev) => ({
      ...prev,
      balance: prev.role === 'FREELANCER' ? prev.balance + target.amount : prev.balance,
      escrowLocked: Math.max(0, prev.escrowLocked - target.amount),
    }));
    const fee = Math.round(target.amount * 0.05 * 100) / 100;
    const txId = `TXN-${Date.now().toString().slice(-4)}`;
    const inv = `INV-2026-${Date.now().toString().slice(-4)}`;
    setTransactions((prev) => [
      {
        id: txId,
        title: `Milestone #${num} Released`,
        projectTitle: contracts.find((c) => c.id === contractId)?.title ?? `Contract #${contractId}`,
        contractId,
        milestoneNum: num,
        milestoneTitle: target.title,
        type: 'MILESTONE_RELEASE',
        amount: target.amount,
        fee,
        netAmount: target.amount - fee,
        status: 'RELEASED',
        date: today,
        party: contracts.find((c) => c.id === contractId)?.clientName ?? 'SkillBridge Client',
        paymentMethod: 'SkillBridge Escrow Ledger',
        invoiceNumber: inv,
        notes: 'Automatically settled upon client milestone approval.',
      },
      ...prev,
    ]);
    appendActivity(
      contractId,
      'PAYMENT',
      `Approved & Released $${target.amount} (Milestone #${num})`,
      target.title
    );
  };

  const addMilestoneComment = (contractId: number, num: number, text: string) => {
    if (!text.trim()) return;
    setMilestones((prev) =>
      prev.map((m) =>
        m.contractId === contractId && m.num === num
          ? {
              ...m,
              comments: [
                ...m.comments,
                {
                  id: `MC-${Date.now()}`,
                  author: currentUser.name,
                  role: currentUser.role,
                  text: text.trim(),
                  time: 'Just now',
                },
              ],
            }
          : m
      )
    );
  };

  const moveTask = (taskId: string, column: TaskColumnKey) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, column } : t)));
    const found = tasks.find((t) => t.id === taskId);
    if (found) {
      appendActivity(found.contractId, 'TASK', `Moved ${taskId} to ${column}`, found.title);
    }
  };

  const addTask = (payload: {
    contractId: number;
    title: string;
    description: string;
    priority: MobileTask['priority'];
    milestone: string;
    dueDate: string;
  }) => {
    const id = `TASK-${Math.floor(100 + Math.random() * 900)}`;
    setTasks((prev) => [
      {
        id,
        contractId: payload.contractId,
        column: 'TODO',
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        assignee: currentUser.name,
        dueDate: payload.dueDate,
        milestone: payload.milestone,
        comments: [],
      },
      ...prev,
    ]);
    appendActivity(payload.contractId, 'TASK', `Created ${id}`, payload.title);
  };

  const addTaskComment = (taskId: string, text: string) => {
    if (!text.trim()) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: `TC-${Date.now()}`, author: currentUser.name, text: text.trim(), time: 'Just now' },
              ],
            }
          : t
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const uploadWorkspaceFile = (contractId: number, name: string, size: string, category: string) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setWorkspaceFiles((prev) => [
      {
        id: `FILE-${Date.now()}`,
        contractId,
        name,
        size,
        category,
        uploadedBy: currentUser.name,
        uploadedAt: today,
      },
      ...prev,
    ]);
    appendActivity(contractId, 'FILE', `Uploaded ${name}`, `${category} (${size})`);
  };

  const deleteWorkspaceFile = (fileId: string) => {
    setWorkspaceFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const runAiToolAsync = async (
    tool: string,
    prompt: string
  ): Promise<{ output: string; source: 'LIVE_API' | 'LOCAL_FALLBACK' }> => {
    const clean = prompt.trim() || 'Full-Stack Spring Boot & React Native Marketplace';
    const meta = await mobileAiService.executeTool(tool, clean);
    const record: MobileAiRun = {
      id: `AI-${Date.now().toString().slice(-4)}`,
      tool,
      prompt: clean,
      output: meta.data,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAiHistory((prev) => [record, ...prev]);
    return { output: meta.data, source: meta.source };
  };

  const runAiTool = (tool: string, prompt: string) => {
    const clean = prompt.trim() || 'Full-Stack Spring Boot & React Native Marketplace';
    let output = '';

    if (tool.toLowerCase().includes('resume')) {
      output = `ATS Match Score: 92/100\nDetected Core Skills: Java, Spring Boot, React Native, TypeScript, MySQL\nRecommended Addition: Add measurable latency/throughput KPIs (+8% recruiter score).`;
    } else if (tool.toLowerCase().includes('proposal')) {
      output = `Tailored Pitch Draft for "${clean}":\nHello team, I can deliver "${clean}" in structured escrow milestones with automated unit/API tests, responsive web/mobile screens, and weekly live demos.`;
    } else if (tool.toLowerCase().includes('budget')) {
      output = `Recommended Budget Band for "${clean}":\n• $3,800 – $5,600 USD (Mid-Senior Fixed Escrow)\n• Phase 1: Architecture (30%) | Phase 2: Core Engineering (45%) | Phase 3: QA & Deployment (25%)`;
    } else if (tool.toLowerCase().includes('timeline')) {
      output = `Recommended Delivery Schedule for "${clean}":\n• Weeks 1-2: DB Schemas & Auth Security\n• Weeks 3-4: API Controllers & UI Screens\n• Week 5: Integration Testing & Release Sign-Off`;
    } else if (tool.toLowerCase().includes('skill')) {
      output = `Skill Gap Scan:\n• Covered: TypeScript, React, REST APIs\n• High-Impact Next Skills: Kubernetes Autoscaling, WebSocket STOMP Fan-out (+14% match rate).`;
    } else {
      output = `AI Generated Brief for "${clean}":\nStructured 4-milestone execution blueprint with automated escrow protection, Kanban task roadmap, and QA acceptance gates.`;
    }

    const record: MobileAiRun = {
      id: `AI-${Date.now().toString().slice(-4)}`,
      tool,
      prompt: clean,
      output,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAiHistory((prev) => [record, ...prev]);
    return output;
  };

  const sendMessage = (
    threadId: string,
    content: string,
    extra?: {
      attachmentName?: string;
      attachmentType?: MobileChatMessage['attachmentType'];
      replyTo?: { senderName: string; content: string };
    }
  ) => {
    if (!content.trim() && !extra?.attachmentName) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      {
        id: `MMSG-${Date.now()}`,
        threadId,
        senderName: currentUser.name,
        content: content.trim() || `Shared attachment: ${extra?.attachmentName}`,
        attachmentName: extra?.attachmentName,
        attachmentType: extra?.attachmentType || (extra?.attachmentName ? 'FILE' : undefined),
        reactions: [],
        replyTo: extra?.replyTo,
        timestamp: now,
        isMe: true,
      },
    ]);
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, lastTime: now, unreadCount: 0 } : t))
    );
  };

  const toggleMessageReaction = (msgId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              reactions: m.reactions.includes(emoji)
                ? m.reactions.filter((r) => r !== emoji)
                : [...m.reactions, emoji],
            }
          : m
      )
    );
  };

  const deleteMessage = (msgId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
  };

  const scheduleMeeting = (payload: {
    title: string;
    participantName: string;
    contractId: number;
    scheduledFor: string;
    duration: string;
  }) => {
    const id = `MMTG-${Date.now().toString().slice(-4)}`;
    setMeetings((prev) => [
      {
        id,
        title: payload.title,
        roomCode: `sb-${Math.random().toString(36).substring(2, 7)}`,
        participantName: payload.participantName,
        contractId: payload.contractId,
        scheduledFor: payload.scheduledFor,
        duration: payload.duration,
        status: 'UPCOMING',
      },
      ...prev,
    ]);
    return id;
  };

  const updateMeetingStatus = (
    id: string,
    status: MobileMeeting['status'],
    rescheduleTo?: string
  ) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status, scheduledFor: rescheduleTo || m.scheduledFor } : m
      )
    );
  };

  const generateMeetingSummary = (id: string) => {
    const target = meetings.find((m) => m.id === id);
    if (!target) return;
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              aiSummary: {
                summary: `AI Summary for "${target.title}" with ${target.participantName}: Confirmed deliverable progress and upcoming escrow review gates.`,
                decisions: [
                  'Approve staging integration testing before escrow approval',
                  'Sync project files inside shared workspace vault',
                ],
                actionItems: [
                  {
                    id: `AIACT-${Date.now()}-1`,
                    title: `Complete action items from ${target.title}`,
                    assignee: currentUser.name,
                    deadline: 'Nov 18',
                  },
                  {
                    id: `AIACT-${Date.now()}-2`,
                    title: `Confirm staging verification with ${target.participantName}`,
                    assignee: target.participantName,
                    deadline: 'Nov 20',
                  },
                ],
                tasksCreated: false,
              },
            }
          : m
      )
    );
  };

  const createTasksFromMeetingSummary = (id: string) => {
    const target = meetings.find((m) => m.id === id);
    if (!target?.aiSummary) return 0;
    let count = 0;
    target.aiSummary.actionItems.forEach((a) => {
      addTask({
        contractId: target.contractId,
        title: a.title,
        description: `Created from AI Meeting Summary: ${target.title}`,
        priority: 'HIGH',
        milestone: 'Milestone 2',
        dueDate: a.deadline,
      });
      count += 1;
    });
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === id && m.aiSummary
          ? { ...m, aiSummary: { ...m.aiSummary, tasksCreated: true } }
          : m
      )
    );
    return count;
  };

  const processMilestonePayment = (
    contractId: number,
    milestoneNum: number,
    paymentMethodLabel: string,
    outcome: 'SUCCESS' | 'FAIL' = 'SUCCESS'
  ) => {
    const target = milestones.find((m) => m.contractId === contractId && m.num === milestoneNum);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const txId = `TXN-${Math.floor(1000 + Math.random() * 8999)}`;
    const invNo = `INV-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const contractTitle = contracts.find((c) => c.id === contractId)?.title ?? `Contract #${contractId}`;
    const partyName = contracts.find((c) => c.id === contractId)?.freelancerName ?? 'SkillBridge Talent';

    if (!target) {
      return { ok: false, transactionId: txId, invoiceNumber: invNo, error: 'Milestone not found.' };
    }

    const platformFee = Math.round(target.amount * 0.03 * 100) / 100;

    if (outcome === 'FAIL') {
      setTransactions((prev) => [
        {
          id: txId,
          title: `Failed Deposit — Milestone #${milestoneNum}`,
          projectTitle: contractTitle,
          contractId,
          milestoneNum,
          milestoneTitle: target.title,
          type: 'ESCROW_FUND',
          amount: target.amount,
          fee: platformFee,
          netAmount: target.amount,
          status: 'FAILED',
          date: today,
          party: partyName,
          paymentMethod: paymentMethodLabel,
          invoiceNumber: invNo,
          notes: 'Gateway authorization declined (3DS challenge expired or limit exceeded).',
        },
        ...prev,
      ]);
      return {
        ok: false,
        transactionId: txId,
        invoiceNumber: invNo,
        error: 'Card issuer declined authorization. Switch method or retry.',
      };
    }

    fundMilestone(contractId, milestoneNum);
    setCurrentUser((prev) => ({
      ...prev,
      escrowLocked: prev.escrowLocked + target.amount,
      balance: Math.max(0, prev.balance - (target.amount + platformFee)),
    }));
    setTransactions((prev) => [
      {
        id: txId,
        title: `Escrow Deposit — Milestone #${milestoneNum}`,
        projectTitle: contractTitle,
        contractId,
        milestoneNum,
        milestoneTitle: target.title,
        type: 'ESCROW_FUND',
        amount: target.amount,
        fee: platformFee,
        netAmount: target.amount,
        status: 'LOCKED',
        date: today,
        party: partyName,
        paymentMethod: paymentMethodLabel,
        invoiceNumber: invNo,
        notes: 'Funds secured in SkillBridge Milestone Escrow.',
      },
      ...prev,
    ]);

    return { ok: true, transactionId: txId, invoiceNumber: invNo };
  };

  const requestWithdrawal = (amount: number, methodLabel: string): string | null => {
    if (amount <= 0 || amount > currentUser.balance) return null;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const txId = `WDR-${Math.floor(1000 + Math.random() * 8999)}`;
    const fee = methodLabel.toLowerCase().includes('upi') ? 10 : 0;

    setCurrentUser((prev) => ({ ...prev, balance: Math.max(0, prev.balance - amount) }));
    setTransactions((prev) => [
      {
        id: txId,
        title: 'Freelancer Wallet Withdrawal',
        projectTitle: 'Wallet Withdrawal',
        type: 'WITHDRAWAL',
        amount,
        fee,
        netAmount: Math.max(0, amount - fee),
        status: 'PENDING',
        date: today,
        party: methodLabel,
        paymentMethod: methodLabel,
        invoiceNumber: `WDR-2026-${txId.slice(-4)}`,
        notes: 'Queued for bank payout settlement (1-2 business days).',
      },
      ...prev,
    ]);
    return txId;
  };

  const addPaymentMethod = (payload: Omit<MobilePaymentMethod, 'id' | 'verified'>) => {
    const cleanLast4 = payload.last4.trim().slice(-4) || '0000';
    const nextItem: MobilePaymentMethod = {
      ...payload,
      last4: cleanLast4,
      id: `PM-${Date.now().toString().slice(-4)}`,
      verified: true,
    };
    setPaymentMethods((prev) => {
      const base = payload.isDefault ? prev.map((m) => ({ ...m, isDefault: false })) : prev;
      return [nextItem, ...base];
    });
  };

  const removePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => {
      const filtered = prev.filter((m) => m.id !== id);
      if (filtered.length > 0 && !filtered.some((m) => m.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });
  };

  const setDefaultPaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })));
  };

  const analyzeProjectScamRisk = (
    description: string,
    requirements: string,
    budget: number,
    verifiedClient: boolean
  ): MobileScamAnalysis => {
    const lower = `${description}\n${requirements}`.toLowerCase();
    const suspiciousKeywords = [
      'telegram',
      'whatsapp',
      'wire transfer',
      'crypto only',
      'free test work',
      'gift card',
      'outside platform',
    ];
    const suspiciousWording = suspiciousKeywords.filter((k) => lower.includes(k));
    const paymentFlags = suspiciousWording.map((k) => `Payment/off-platform trigger: "${k}"`);
    if (budget > 0 && budget < 100) {
      paymentFlags.push(`Budget ($${budget}) is unusually low for production work.`);
    }

    const redFlags = [...suspiciousWording.map((w) => `Detected keyword "${w}"`)];
    if (!verifiedClient) {
      redFlags.push('Client account is unverified / lacks escrow history.');
    }

    const riskScore = Math.min(99, 12 + suspiciousWording.length * 24 + (!verifiedClient ? 18 : 0) + (budget > 0 && budget < 100 ? 14 : 0));
    const severity: 'LOW' | 'MEDIUM' | 'HIGH' =
      riskScore >= 65 ? 'HIGH' : riskScore >= 35 ? 'MEDIUM' : 'LOW';

    return {
      riskScore,
      severity,
      suspiciousWording,
      paymentFlags: paymentFlags.length ? paymentFlags : ['No off-platform payment evasion triggers found.'],
      redFlags: redFlags.length ? redFlags : ['No major scam red flags detected.'],
      recommendations:
        severity === 'LOW'
          ? ['Standard milestone escrow protection is safe for starting work.']
          : [
              'Never share code before SkillBridge Milestone Escrow is marked FUNDED.',
              'Keep all messages and files inside SkillBridge Workspace.',
              'Escalate this listing via Report Suspicious Activity.',
            ],
    };
  };

  const submitSecurityReport = (payload: {
    reportType: MobileReportType;
    targetType: MobileSecurityReport['targetType'];
    targetName: string;
    description: string;
    evidenceFiles: string[];
  }): string => {
    const id = `RPT-${Math.floor(4100 + Math.random() * 5800)}`;
    const analysis = analyzeProjectScamRisk(payload.description, '', 0, true);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const entry: MobileSecurityReport = {
      id,
      reportType: payload.reportType,
      targetType: payload.targetType,
      targetName: payload.targetName.trim() || 'Unspecified Target',
      reporterName: currentUser.name,
      reporterRole: currentUser.role,
      description: payload.description.trim(),
      evidenceFiles: payload.evidenceFiles,
      aiRiskScore: analysis.riskScore,
      aiSeverity: analysis.severity,
      status: 'SUBMITTED',
      submittedAt: today,
    };
    setSecurityReports((prev) => [entry, ...prev]);

    if (
      analysis.riskScore >= 36 ||
      payload.reportType === 'SCAM_PROJECT' ||
      payload.reportType === 'OFF_PLATFORM_PAYMENT'
    ) {
      setFlaggedAccounts((prev) => [
        {
          id,
          user: entry.targetName,
          role: entry.targetType === 'PROJECT' ? 'Project' : 'Account',
          riskLevel: analysis.riskScore >= 65 ? 'HIGH' : 'MEDIUM',
          reason: `User Report (${payload.reportType}): ${entry.description.slice(0, 80)}`,
          aiConfidence: `${Math.max(analysis.riskScore, 76)}% AI Confidence`,
          status: 'ACTIVE',
          date: 'Just now',
        },
        ...prev,
      ]);
    }
    return id;
  };

  const updateSecurityReportStatus = (
    reportId: string,
    status: MobileReportStatus,
    resolutionNotes?: string
  ) => {
    setSecurityReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status, resolutionNotes: resolutionNotes ?? r.resolutionNotes }
          : r
      )
    );
  };

  const suspendFlaggedAccount = (id: string) => {
    setFlaggedAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'SUSPENDED' } : a)));
  };

  const dismissFlaggedAccount = (id: string) => {
    setFlaggedAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'DISMISSED' } : a)));
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const addCalendarEvent = (payload: Omit<MobileCalendarEvent, 'id'>): string => {
    const id = `EVT-${Date.now().toString().slice(-4)}`;
    setCalendarEvents((prev) => [{ ...payload, id }, ...prev]);
    return id;
  };

  const deleteCalendarEvent = (id: string) => {
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const updateNotificationPrefs = (patch: Partial<MobileNotificationPreferences>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...patch }));
  };

  const submitReview = (
    payload: Omit<MobileReviewItem, 'id' | 'createdAt' | 'reviewerName'>
  ): string => {
    const id = `REV-${Date.now().toString().slice(-4)}`;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const avg =
      Math.round(
        ((payload.overallRating +
          payload.communicationRating +
          payload.workQualityRating +
          payload.timelinessRating +
          payload.professionalismRating) /
          5) *
          10
      ) / 10;
    setReviewsList((prev) => [
      {
        ...payload,
        overallRating: avg || payload.overallRating,
        id,
        reviewerName: currentUser.name,
        createdAt: today,
      },
      ...prev,
    ]);
    return id;
  };

  const addAuditLog = (action: string, target: string, details: string) => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        actor: currentUser.name,
        action,
        target,
        details,
        timestamp: `Today · ${timeLabel}`,
      },
      ...prev,
    ]);
  };

  const toggleManagedUserStatus = (id: string) => {
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
        addAuditLog(`USER_${nextStatus}`, u.name, `Toggled status to ${nextStatus}`);
        return { ...u, status: nextStatus };
      })
    );
  };

  const verifyManagedUser = (id: string) => {
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        addAuditLog('USER_VERIFIED', u.name, 'Granted KYC verified badge.');
        return { ...u, verified: true, status: 'ACTIVE' };
      })
    );
  };

  const deleteManagedUser = (id: string) => {
    setManagedUsers((prev) => prev.filter((u) => u.id !== id));
    addAuditLog('USER_DELETED', id, 'Removed user from platform directory.');
  };

  const approveWithdrawalMobile = (txnId: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === txnId ? { ...t, status: 'COMPLETED' } : t))
    );
    addAuditLog('WITHDRAWAL_APPROVED', txnId, 'Released payout to verified bank/UPI.');
  };

  const rejectWithdrawalMobile = (txnId: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === txnId ? { ...t, status: 'FAILED' } : t))
    );
    addAuditLog('WITHDRAWAL_REJECTED', txnId, 'Flagged & declined withdrawal request.');
  };

  const processRefundMobile = (refundId: string, decision: 'APPROVED' | 'REJECTED') => {
    setRefundRequests((prev) =>
      prev.map((r) => (r.id === refundId ? { ...r, status: decision } : r))
    );
    addAuditLog(`REFUND_${decision}`, refundId, `Marked refund ${decision}.`);
  };

  const resolveDisputeMobile = (
    id: string,
    decision: 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT'
  ) => {
    const label =
      decision === 'SPLIT'
        ? '50% Client Refund / 50% Freelancer Release'
        : decision === 'REFUND_CLIENT'
        ? '100% Refunded to Client'
        : decision === 'RELEASE_FREELANCER'
        ? '100% Released to Freelancer'
        : 'Claim Rejected';
    setDisputesList((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: decision === 'REJECT' ? 'REJECTED' : 'RESOLVED',
              decisionSummary: label,
            }
          : d
      )
    );
    addAuditLog('DISPUTE_RESOLVED', id, label);
  };

  const deleteReviewMobile = (reviewId: string) => {
    setReviewsList((prev) => prev.filter((r) => r.id !== reviewId));
    addAuditLog('REVIEW_DELETED', reviewId, 'Removed review during moderation.');
  };

  const addCategoryMobile = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setCategoriesList((prev) => [
      { id: `cat-${Date.now().toString().slice(-4)}`, name: clean, active: true, projectsCount: 0 },
      ...prev,
    ]);
    addAuditLog('CATEGORY_ADDED', clean, 'Added marketplace category.');
  };

  const toggleCategoryMobile = (id: string) => {
    setCategoriesList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
    addAuditLog('CATEGORY_TOGGLED', id, 'Toggled category visibility.');
  };

  const deleteCategoryMobile = (id: string) => {
    setCategoriesList((prev) => prev.filter((c) => c.id !== id));
    addAuditLog('CATEGORY_DELETED', id, 'Deleted category.');
  };

  const addSkillMobile = (name: string, category: string) => {
    const clean = name.trim();
    if (!clean) return;
    setSkillsList((prev) => [
      { id: `sk-${Date.now().toString().slice(-4)}`, name: clean, category, usageCount: 1 },
      ...prev,
    ]);
    addAuditLog('SKILL_ADDED', clean, `Added under ${category}.`);
  };

  const deleteSkillMobile = (id: string) => {
    setSkillsList((prev) => prev.filter((s) => s.id !== id));
    addAuditLog('SKILL_DELETED', id, 'Deleted skill tag.');
  };

  const mergeSkillsMobile = (sourceId: string, targetId: string) => {
    const src = skillsList.find((s) => s.id === sourceId);
    if (!src || sourceId === targetId) return;
    setSkillsList((prev) =>
      prev
        .filter((s) => s.id !== sourceId)
        .map((s) =>
          s.id === targetId ? { ...s, usageCount: s.usageCount + src.usageCount } : s
        )
    );
    addAuditLog('SKILLS_MERGED', `${sourceId} -> ${targetId}`, `Merged ${src.name}.`);
  };

  const updateAiConfigMobile = (patch: Partial<MobileAiConfig>) => {
    setAiConfig((prev) => ({ ...prev, ...patch }));
    addAuditLog('AI_CONFIG_UPDATED', 'AI Engine', 'Updated platform AI policy switches.');
  };

  const updatePlatformSettingsMobile = (patch: Partial<MobilePlatformSettings>) => {
    setPlatformSettings((prev) => ({ ...prev, ...patch }));
    addAuditLog('SETTINGS_UPDATED', 'Platform Policy', 'Saved global fee/registration policy.');
  };

  const updateUserSettingsMobile = (patch: Partial<MobileUserSettings>) => {
    setUserSettings((prev) => ({ ...prev, ...patch }));
  };

  const deleteAccountMobile = () => {
    setIsAuthenticated(false);
  };

  const createSupportTicketMobile = (
    category: string,
    subject: string,
    description: string
  ): string => {
    const id = `TKT-${Math.floor(710 + Math.random() * 280)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSupportTickets((prev) => [
      {
        id,
        category,
        subject: subject.trim(),
        description: description.trim(),
        status: 'OPEN',
        createdAt: 'Today',
        messages: [
          { id: `TM-${Date.now()}`, senderName: currentUser.name, text: description.trim(), time: nowTime },
        ],
      },
      ...prev,
    ]);
    return id;
  };

  const replySupportTicketMobile = (ticketId: string, text: string) => {
    if (!text.trim()) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'IN_PROGRESS',
              messages: [
                ...t.messages,
                { id: `TM-${Date.now()}`, senderName: currentUser.name, text: text.trim(), time: nowTime },
              ],
            }
          : t
      )
    );
  };

  const sendSupportChatMobile = (text: string) => {
    if (!text.trim()) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSupportChatMsgs((prev) => [
      ...prev,
      { id: `SC-${Date.now()}`, senderName: currentUser.name, text: text.trim(), isMe: true, time: nowTime },
      {
        id: `SC-${Date.now() + 1}`,
        senderName: 'Aria · Concierge',
        text: 'Thanks! Escrow milestones protect every deliverable, and you can also open a formal ticket in the Tickets tab.',
        isMe: false,
        time: nowTime,
      },
    ]);
  };

  const palette = getPalette(isDark);

  return (
    <MobileAppContext.Provider
      value={{
        isDark,
        palette,
        toggleTheme: () => setIsDark((v) => !v),
        currentUser,
        isAuthenticated,
        login,
        register,
        completeOnboarding,
        markEmailVerified: () => setCurrentUser((u) => ({ ...u, verified: true })),
        loginAsync,
        registerAsync,
        logout: () => {
          void mobileAuthService.logout();
          void removeMobileStorage(MOBILE_STORAGE_KEYS.AUTH_SESSION);
          setIsAuthenticated(false);
        },
        switchRole,
        jobs,
        savedJobIds,
        toggleSaveJob,
        postJob,
        updateJobStatus,
        deleteJob,
        proposals,
        submitProposal,
        withdrawProposal,
        updateProposalStatus,
        freelancers,
        savedFreelancerIds,
        compareFreelancerIds,
        toggleSaveFreelancer,
        toggleCompareFreelancer,
        invitedFreelancerIds,
        inviteFreelancer,
        myProfile,
        updateMyProfile,
        addPortfolioItem,
        deletePortfolioItem,
        clientProfile,
        updateClientProfile,
        contracts,
        createCustomContract,
        completeContract,
        milestones,
        fundMilestone,
        startMilestone,
        addMilestone,
        submitMilestoneWork,
        requestMilestoneRevision,
        resubmitMilestoneWork,
        approveMilestone,
        addMilestoneComment,
        tasks,
        moveTask,
        addTask,
        addTaskComment,
        deleteTask,
        workspaceFiles,
        uploadWorkspaceFile,
        deleteWorkspaceFile,
        workspaceActivities,
        aiHistory,
        runAiTool,
        runAiToolAsync,
        chatThreads,
        messages,
        sendMessage,
        toggleMessageReaction,
        deleteMessage,
        meetings,
        scheduleMeeting,
        updateMeetingStatus,
        generateMeetingSummary,
        createTasksFromMeetingSummary,
        transactions,
        paymentMethods,
        processMilestonePayment,
        requestWithdrawal,
        addPaymentMethod,
        removePaymentMethod,
        setDefaultPaymentMethod,
        securityReports,
        flaggedAccounts,
        analyzeProjectScamRisk,
        submitSecurityReport,
        updateSecurityReportStatus,
        suspendFlaggedAccount,
        dismissFlaggedAccount,
        calendarEvents,
        addCalendarEvent,
        deleteCalendarEvent,
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        notificationPrefs,
        updateNotificationPrefs,
        reviewsList,
        submitReview,
        managedUsers,
        toggleManagedUserStatus,
        verifyManagedUser,
        deleteManagedUser,
        refundRequests,
        approveWithdrawalMobile,
        rejectWithdrawalMobile,
        processRefundMobile,
        auditLogs,
        addAuditLog,
        disputesList,
        resolveDisputeMobile,
        deleteReviewMobile,
        categoriesList,
        addCategoryMobile,
        toggleCategoryMobile,
        deleteCategoryMobile,
        skillsList,
        addSkillMobile,
        deleteSkillMobile,
        mergeSkillsMobile,
        aiConfig,
        updateAiConfigMobile,
        platformSettings,
        updatePlatformSettingsMobile,
        userSettings,
        updateUserSettingsMobile,
        deleteAccountMobile,
        supportTickets,
        createSupportTicketMobile,
        replySupportTicketMobile,
        supportChatMsgs,
        sendSupportChatMobile,
      }}
    >
      {children}
    </MobileAppContext.Provider>
  );
};

export function useMobileApp(): MobileAppContextValue {
  const ctx = useContext(MobileAppContext);
  if (!ctx) {
    throw new Error('useMobileApp must be used inside MobileAppProvider');
  }
  return ctx;
}
