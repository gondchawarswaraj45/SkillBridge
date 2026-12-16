import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { aiService } from '@/services/ai.service';
import type {
  UserRole,
  AccountStatus,
  ProposalStatus,
} from '@skillbridge/shared';

import { useAuth, type AuthSessionUser } from '@/context/AuthContext';
import type {
  User,
  Job,
  ProposalRecord,
  ContractRecord,
  FreelancerDirectoryItem,
  FreelancerProfileData,
  ClientProfileData,
  MilestoneLifecycleStatus,
  TaskItem,
  Milestone,
  WorkspaceActivity,
  WorkspaceFile,
  ChatThread,
  ChatMessage,
  MeetingAiSummary,
  MeetingItem,
  TransactionItem,
  PaymentMethodItem,
  ManagedUser,
  RefundRequestItem,
  FlaggedAccount,
  PendingVerification,
  ReportType,
  ReportStatus,
  DisputeStatus,
  DisputeRecord,
  UserPreferencesState,
  ActiveSessionItem,
  SupportTicketCategory,
  SupportTicket,
  SupportChatMessage,
  SecurityReport,
  CalendarEventItem,
  ReviewItem,
  RegistrationMetadata,
} from '@/types/appTypes';
export * from '@/types/appTypes';
import {
  defaultJobs,
  defaultProposals,
  defaultContracts,
  defaultFreelancers,
  defaultFreelancerProfile,
  defaultClientProfile,
  defaultTasks,
  defaultMilestones,
  defaultWorkspaceActivities,
  defaultWorkspaceFiles,
  defaultThreads,
  defaultMessages,
  defaultMeetings,
  defaultTransactions,
  defaultPaymentMethods,
  defaultUsersList,
  defaultRefundRequests,
  defaultDisputes,
  defaultFlaggedAccounts,
  defaultPendingVerifications,
  defaultSecurityReports,
  defaultCalendarEvents,
  defaultReviews,
  defaultUserSettings,
  defaultActiveSessions,
  defaultSupportTickets,
  defaultSupportChat,
} from '@/data/seeds';

interface AppContextType {
  currentUser: User;
  isAuthenticated: boolean;
  switchRole: (role: UserRole) => void;
  login: (
    email: string,
    password: string,
    preferredRole?: UserRole,
    rememberMe?: boolean
  ) => {
    success: boolean;
    role?: UserRole;
    accountStatus?: AccountStatus;
    onboardingCompleted?: boolean;
    suspensionReason?: string;
    message?: string;
  };
  register: (
    fullName: string,
    email: string,
    password: string,
    role: 'FREELANCER' | 'CLIENT',
    metadata?: RegistrationMetadata
  ) => { success: boolean; message?: string; userId?: string };
  markEmailVerified: () => void;
  updateCurrentUserEmail: (newEmail: string) => void;
  resetUserPassword: (email: string, newPassword: string) => void;
  logout: () => void;

  // Jobs & Marketplace
  jobs: Job[];
  postJob: (job: Omit<Job, 'id' | 'postedTime' | 'proposals' | 'status'>, initialStatus?: Job['status']) => number;
  updateJob: (jobId: number, patch: Partial<Job>) => void;
  toggleJobStatus: (jobId: number) => void;
  deleteJob: (jobId: number) => void;

  // Proposals
  proposals: ProposalRecord[];
  submitProposal: (
    jobId: number,
    coverLetter: string,
    proposedBudget: number,
    duration: string,
    extra?: {
      relevantExperience?: string;
      attachments?: { name: string; size: string }[];
      milestonesPlan?: { title: string; amount: number; duration: string }[];
    }
  ) => void;
  editProposal: (
    proposalId: string,
    patch: {
      coverLetter: string;
      proposedBudget: number;
      duration: string;
      relevantExperience?: string;
    }
  ) => void;
  markProposalViewed: (proposalId: string) => void;
  updateProposalStatus: (proposalId: string, status: ProposalStatus, clientResponse?: string) => void;

  // Contracts
  contracts: ContractRecord[];
  inviteFreelancer: (freelancerId: number, projectTitle: string, message: string) => void;
  createCustomContract: (payload: {
    title: string;
    freelancerId: string;
    freelancerName: string;
    proposalId?: string;
    totalBudget: number;
    dueDate: string;
    startDate: string;
    initialMilestoneTitle?: string;
    initialEscrow?: number;
    milestones?: { title: string; amount: number; duration: string }[];
  }) => number;
  completeContract: (contractId: number, review?: { rating: number; comment: string }) => void;
  updateContractStatus: (contractId: number, status: ContractRecord['status']) => void;

  // Freelancers Directory & Profiles
  freelancers: FreelancerDirectoryItem[];
  freelancerProfile: FreelancerProfileData;
  updateFreelancerProfile: (data: Partial<FreelancerProfileData>) => void;
  clientProfile: ClientProfileData;
  updateClientProfile: (data: Partial<ClientProfileData>) => void;

  // Tasks (Kanban)
  tasks: Record<string, TaskItem[]>;
  moveTask: (taskId: string, targetCol: string, contractId?: number) => void;
  addTask: (col: string, task: Omit<TaskItem, 'id' | 'commentsCount' | 'filesCount'>) => void;
  updateTask: (taskId: string, patch: Partial<TaskItem>) => void;
  addTaskComment: (taskId: string, text: string) => void;
  addTaskAttachment: (taskId: string, name: string, size: string) => void;
  deleteTask: (col: string, taskId: string, contractId?: number) => void;

  // Milestones & Escrow
  milestones: Milestone[];
  addMilestone: (
    contractId: number,
    payload: { title: string; description: string; amount: number; date: string; requirements?: string[] }
  ) => void;
  updateMilestoneItem: (num: number, patch: Partial<Milestone>, contractId?: number) => void;
  fundMilestone: (num: number, contractId?: number) => void;
  startMilestone: (num: number, contractId?: number) => void;
  submitDeliverable: (num: number, notes: string, url: string, contractId?: number) => void;
  submitMilestoneWork: (
    num: number,
    payload: {
      description: string;
      githubUrl?: string;
      liveDemoUrl?: string;
      notes?: string;
      files: string[];
      isDraft?: boolean;
    },
    contractId?: number
  ) => void;
  requestMilestoneRevision: (
    num: number,
    revisionNotes: string,
    revisionDeadline: string,
    contractId?: number
  ) => void;
  resubmitMilestoneWork: (
    num: number,
    payload: {
      description: string;
      githubUrl?: string;
      liveDemoUrl?: string;
      notes?: string;
      files: string[];
    },
    contractId?: number
  ) => void;
  addMilestoneComment: (num: number, text: string, contractId?: number) => void;
  approveMilestone: (num: number, contractId?: number) => void;

  // Workspace Files & Activity Log
  workspaceFiles: WorkspaceFile[];
  uploadWorkspaceFile: (contractId: number, name: string, size: string, category: string) => void;
  deleteWorkspaceFile: (fileId: string, contractId?: number) => void;
  workspaceActivities: WorkspaceActivity[];
  logWorkspaceActivity: (
    contractId: number,
    type: WorkspaceActivity['type'],
    title: string,
    description: string
  ) => void;

  // Billing & Transactions
  transactions: TransactionItem[];
  paymentMethods: PaymentMethodItem[];
  addPaymentMethod: (payload: Omit<PaymentMethodItem, 'id' | 'verified'>) => void;
  updatePaymentMethod: (id: string, patch: Partial<PaymentMethodItem>) => void;
  removePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;
  processMilestonePayment: (payload: {
    milestoneNum: number;
    contractId?: number;
    amount: number;
    fee: number;
    paymentMethodLabel: string;
    simulateSuccess: boolean;
  }) => { transactionId: string; success: boolean; contractId: number };
  requestWithdrawal: (amount: number, method: string) => string | null;
  depositEscrow: (amount: number, projectTitle: string) => void;

  // Admin Governance
  usersList: ManagedUser[];
  toggleUserStatus: (userId: string) => void;
  updateManagedUser: (userId: string, patch: Partial<ManagedUser>) => void;
  setManagedUserStatus: (
    userId: string,
    status: AccountStatus,
    reason?: string,
    suspensionUntil?: string
  ) => void;
  deleteManagedUser: (userId: string) => void;
  verifyUserAccount: (userId: string) => void;
  moderateJob: (jobId: number, status: Job['status']) => void;
  approveWithdrawal: (txnId: string) => void;
  rejectWithdrawal: (txnId: string, reason?: string) => void;
  refundRequests: RefundRequestItem[];
  processRefundRequest: (
    refundId: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string
  ) => void;
  flaggedAccounts: FlaggedAccount[];
  suspendAccount: (accountId: string) => void;
  dismissFlag: (accountId: string) => void;
  pendingVerifications: PendingVerification[];
  approveVerification: (id: number) => void;
  rejectVerification: (id: number) => void;
  securityReports: SecurityReport[];
  submitSecurityReport: (payload: {
    reportType: ReportType;
    targetType: SecurityReport['targetType'];
    targetId?: string;
    targetName: string;
    description: string;
    evidenceFiles: string[];
  }) => string;
  updateSecurityReportStatus: (
    reportId: string,
    status: ReportStatus,
    resolutionNotes?: string
  ) => void;

  // Chat & Meetings
  chatThreads: ChatThread[];
  activeThreadId: string;
  setActiveThreadId: (threadId: string) => void;
  markThreadRead: (threadId: string) => void;
  messages: ChatMessage[];
  sendMessage: (
    content: string,
    attachmentName?: string,
    extra?: {
      attachmentType?: ChatMessage['attachmentType'];
      attachmentSize?: string;
      replyTo?: ChatMessage['replyTo'];
    }
  ) => void;
  toggleMessageReaction: (messageId: string, emoji: string) => void;
  deleteMessage: (messageId: string) => void;
  meetings: MeetingItem[];
  scheduleMeeting: (
    title: string,
    participantName: string,
    scheduledFor: string,
    extra?: {
      contractId?: number;
      projectName?: string;
      date?: string;
      startTime?: string;
      duration?: string;
      description?: string;
      requestType?: 'SCHEDULED' | 'REQUEST';
    }
  ) => string;
  updateMeetingStatus: (
    meetingId: string,
    status: MeetingItem['status'],
    rescheduleTo?: string
  ) => void;
  generateMeetingSummary: (meetingId: string) => void;
  createTasksFromMeetingSummary: (meetingId: string, contractId?: number) => number;

  // Calendar & Reviews (Phase 13)
  calendarEvents: CalendarEventItem[];
  addCalendarEvent: (payload: Omit<CalendarEventItem, 'id'>) => string;
  updateCalendarEvent: (id: string, patch: Partial<CalendarEventItem>) => void;
  deleteCalendarEvent: (id: string) => void;
  reviewsList: ReviewItem[];
  submitReview: (payload: Omit<ReviewItem, 'id' | 'createdAt' | 'reviewerName' | 'reviewerRole'>) => string;
  deleteReview: (reviewId: string) => void;
  disputesList: DisputeRecord[];
  updateDisputeStatus: (id: string, status: DisputeStatus, adminNotes?: string) => void;
  resolveDispute: (
    id: string,
    payload: {
      decision: 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT';
      refundPercent: number;
      releasePercent: number;
      adminNotes: string;
    }
  ) => void;

  // User Settings & Support (Phase 16)
  userSettings: UserPreferencesState;
  updateUserSettings: (patch: Partial<UserPreferencesState>) => void;
  activeSessions: ActiveSessionItem[];
  logoutAllDevices: () => void;
  deleteCurrentAccount: (reason: string) => void;
  supportTickets: SupportTicket[];
  createSupportTicket: (payload: {
    category: SupportTicketCategory;
    subject: string;
    description: string;
    attachments: string[];
  }) => string;
  replyToSupportTicket: (ticketId: string, text: string) => void;
  resolveSupportTicket: (ticketId: string) => void;
  supportChatMessages: SupportChatMessage[];
  sendSupportChatMessage: (text: string) => void;
}

const STORAGE_KEY = 'skillbridge_web_state_v2';

const AppContext = createContext<AppContextType | undefined>(undefined);

function loadPersisted<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toast = useToast();
  const {
    sessionUser,
    isAuthenticated,
    setSessionUserState,
    updateSessionUser,
    clearSession,
  } = useAuth();

  const [walletState, setWalletState] = useState<{ balance: number; escrowLocked: number }>(() =>
    loadPersisted('walletState', { balance: 24850, escrowLocked: 2700 })
  );

  const currentUser: User = useMemo(() => {
    if (!sessionUser) {
      return {
        id: 'guest',
        name: 'Guest User',
        email: 'guest@skillbridge.dev',
        role: 'FREELANCER',
        balance: 0,
        escrowLocked: 0,
        verified: false,
      };
    }
    return {
      id: sessionUser.id,
      name: sessionUser.fullName,
      email: sessionUser.email,
      role: sessionUser.role,
      balance: walletState.balance,
      escrowLocked: walletState.escrowLocked,
      avatar: sessionUser.avatarUrl,
      verified: sessionUser.emailVerified || sessionUser.identityVerified,
    };
  }, [sessionUser, walletState]);

  const [jobs, setJobs] = useState<Job[]>(() => loadPersisted('jobs', defaultJobs));
  const [proposals, setProposals] = useState<ProposalRecord[]>(() =>
    loadPersisted('proposals', defaultProposals)
  );
  const [contracts, setContracts] = useState<ContractRecord[]>(() =>
    loadPersisted('contracts', defaultContracts)
  );
  const [freelancers, setFreelancers] = useState<FreelancerDirectoryItem[]>(() =>
    loadPersisted('freelancers', defaultFreelancers)
  );
  const [freelancerProfile, setFreelancerProfile] = useState<FreelancerProfileData>(() =>
    loadPersisted('freelancerProfile', defaultFreelancerProfile)
  );
  const [clientProfile, setClientProfile] = useState<ClientProfileData>(() =>
    loadPersisted('clientProfile', defaultClientProfile)
  );
  const [tasks, setTasks] = useState<Record<string, TaskItem[]>>(() =>
    loadPersisted('tasks', defaultTasks)
  );
  const [milestones, setMilestones] = useState<Milestone[]>(() =>
    loadPersisted('milestones', defaultMilestones)
  );
  const [workspaceFiles, setWorkspaceFiles] = useState<WorkspaceFile[]>(() =>
    loadPersisted('workspaceFiles', defaultWorkspaceFiles)
  );
  const [workspaceActivities, setWorkspaceActivities] = useState<WorkspaceActivity[]>(() =>
    loadPersisted('workspaceActivities', defaultWorkspaceActivities)
  );
  const [transactions, setTransactions] = useState<TransactionItem[]>(() =>
    loadPersisted('transactions', defaultTransactions)
  );
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>(() =>
    loadPersisted('paymentMethods', defaultPaymentMethods)
  );
  const [usersList, setUsersList] = useState<ManagedUser[]>(() =>
    loadPersisted('usersList', defaultUsersList)
  );
  const [flaggedAccounts, setFlaggedAccounts] = useState<FlaggedAccount[]>(() =>
    loadPersisted('flaggedAccounts', defaultFlaggedAccounts)
  );
  const [pendingVerifications, setPendingVerifications] = useState<PendingVerification[]>(() =>
    loadPersisted('pendingVerifications', defaultPendingVerifications)
  );
  const [securityReports, setSecurityReports] = useState<SecurityReport[]>(() =>
    loadPersisted('securityReports', defaultSecurityReports)
  );
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(defaultThreads);
  const [activeThreadId, setActiveThreadId] = useState<string>('thread-1');
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadPersisted('messages', defaultMessages)
  );
  const [meetings, setMeetings] = useState<MeetingItem[]>(() =>
    loadPersisted('meetings', defaultMeetings)
  );
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>(() =>
    loadPersisted('calendarEvents', defaultCalendarEvents)
  );
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>(() =>
    loadPersisted('reviewsList', defaultReviews)
  );
  const [refundRequests, setRefundRequests] = useState<RefundRequestItem[]>(() =>
    loadPersisted('refundRequests', defaultRefundRequests)
  );
  const [disputesList, setDisputesList] = useState<DisputeRecord[]>(() =>
    loadPersisted('disputesList', defaultDisputes)
  );
  const [userSettings, setUserSettings] = useState<UserPreferencesState>(() =>
    loadPersisted('userSettings', defaultUserSettings)
  );
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>(defaultActiveSessions);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    loadPersisted('supportTickets', defaultSupportTickets)
  );
  const [supportChatMessages, setSupportChatMessages] = useState<SupportChatMessage[]>(defaultSupportChat);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          walletState,
          jobs,
          proposals,
          contracts,
          freelancers,
          freelancerProfile,
          clientProfile,
          tasks,
          milestones,
          workspaceFiles,
          workspaceActivities,
          transactions,
          paymentMethods,
          usersList,
          flaggedAccounts,
          pendingVerifications,
          securityReports,
          messages,
          meetings,
          calendarEvents,
          reviewsList,
          refundRequests,
          disputesList,
          userSettings,
          supportTickets,
        })
      );
    } catch {
      // Ignore storage quota issues in demo mode
    }
  }, [
    walletState,
    jobs,
    proposals,
    contracts,
    freelancers,
    freelancerProfile,
    clientProfile,
    tasks,
    milestones,
    workspaceFiles,
    workspaceActivities,
    transactions,
    paymentMethods,
    usersList,
    flaggedAccounts,
    pendingVerifications,
    securityReports,
    messages,
    meetings,
    calendarEvents,
    reviewsList,
    refundRequests,
    disputesList,
    userSettings,
    supportTickets,
  ]);

  const splitName = (fullName: string): { firstName: string; lastName: string } => {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    return {
      firstName: parts[0] || 'SkillBridge',
      lastName: parts.slice(1).join(' ') || 'Member',
    };
  };

  const switchRole = (newRole: UserRole) => {
    const nextName =
      newRole === 'FREELANCER'
        ? freelancerProfile.fullName
        : newRole === 'CLIENT'
        ? clientProfile.companyName
        : 'Super Admin';
    const nextEmail =
      newRole === 'FREELANCER'
        ? freelancerProfile.email
        : newRole === 'CLIENT'
        ? clientProfile.email
        : 'admin@skillbridge.dev';
    const { firstName, lastName } = splitName(nextName);

    setSessionUserState(
      {
        id: sessionUser?.id || (newRole === 'ADMIN' ? 'admin-1' : `usr-${Date.now()}`),
        firstName,
        lastName,
        fullName: nextName,
        email: nextEmail,
        role: newRole,
        accountStatus: 'ACTIVE',
        emailVerified: true,
        identityVerified: true,
        twoFactorEnabled: newRole === 'ADMIN',
        onboardingCompleted: true,
      },
      true,
      `demo-jwt-${newRole.toLowerCase()}`
    );
    toast.info('Role Switched', `Now viewing platform as ${newRole}`);
  };

  const login = (
    email: string,
    password: string,
    preferredRole: UserRole = 'FREELANCER',
    rememberMe = true
  ): {
    success: boolean;
    role?: UserRole;
    accountStatus?: AccountStatus;
    onboardingCompleted?: boolean;
    suspensionReason?: string;
    message?: string;
  } => {
    const cleanEmail = email.trim().toLowerCase();

    if (preferredRole === 'ADMIN') {
      if (
        (cleanEmail === 'admin' ||
          cleanEmail === 'admin@skillbridge.dev' ||
          cleanEmail === 'security@skillbridge.dev') &&
        password === 'admin123'
      ) {
        const adminSession: AuthSessionUser = {
          id: 'admin-1',
          firstName: 'Super',
          lastName: 'Admin',
          fullName: 'Super Admin',
          email: 'admin@skillbridge.dev',
          role: 'ADMIN',
          accountStatus: 'ACTIVE',
          emailVerified: true,
          identityVerified: true,
          twoFactorEnabled: true,
          onboardingCompleted: true,
        };
        setWalletState({ balance: 142000, escrowLocked: 384500 });
        setSessionUserState(adminSession, rememberMe, 'demo-jwt-admin-token');
        toast.success('Admin Authenticated', 'Welcome to the SkillBridge Governance Console.');
        return {
          success: true,
          role: 'ADMIN',
          accountStatus: 'ACTIVE',
          onboardingCompleted: true,
        };
      }
      return { success: false, message: 'Invalid admin credentials. Use admin / admin123.' };
    }

    const existing = usersList.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing?.password && existing.password !== password) {
      return { success: false, message: 'Incorrect password for this account.' };
    }

    const assignedRole: UserRole = existing ? existing.role : preferredRole;
    const derivedStatus: AccountStatus =
      existing?.status ||
      (cleanEmail === 'suspended@skillbridge.dev'
        ? 'SUSPENDED'
        : cleanEmail === 'pending@skillbridge.dev'
        ? 'PENDING_VERIFICATION'
        : 'ACTIVE');

    const fullName =
      existing?.name ||
      (assignedRole === 'CLIENT' ? clientProfile.companyName : freelancerProfile.fullName);
    const { firstName, lastName } = splitName(fullName);
    const suspensionReason =
      derivedStatus === 'SUSPENDED'
        ? 'Account suspended due to automated Trust & Safety compliance review (off-platform solicitation check).'
        : undefined;

    setWalletState({
      balance: assignedRole === 'CLIENT' ? 54200 : 24850,
      escrowLocked: 2700,
    });
    setSessionUserState(
      {
        id: existing?.id || `user-${Date.now()}`,
        firstName,
        lastName,
        fullName,
        email: cleanEmail,
        role: assignedRole,
        accountStatus: derivedStatus,
        suspensionReason,
        emailVerified: existing?.verified ?? derivedStatus === 'ACTIVE',
        identityVerified: existing?.verified ?? derivedStatus === 'ACTIVE',
        twoFactorEnabled: false,
        onboardingCompleted: derivedStatus !== 'PENDING_VERIFICATION',
      },
      rememberMe,
      `demo-jwt-${assignedRole.toLowerCase()}`
    );

    if (derivedStatus === 'SUSPENDED') {
      return {
        success: true,
        role: assignedRole,
        accountStatus: 'SUSPENDED',
        suspensionReason,
      };
    }

    if (derivedStatus === 'PENDING_VERIFICATION') {
      return {
        success: true,
        role: assignedRole,
        accountStatus: 'PENDING_VERIFICATION',
        onboardingCompleted: false,
      };
    }

    toast.success('Welcome Back!', `Signed in as ${fullName}`);
    return {
      success: true,
      role: assignedRole,
      accountStatus: 'ACTIVE',
      onboardingCompleted: true,
    };
  };

  const register = (
    fullName: string,
    email: string,
    password: string,
    role: 'FREELANCER' | 'CLIENT',
    metadata?: RegistrationMetadata
  ): { success: boolean; message?: string; userId?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin@skillbridge.dev' || cleanEmail === 'admin') {
      return { success: false, message: 'Admin accounts cannot be created via public registration.' };
    }
    const exists = usersList.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const id = `USR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newManagedUser: ManagedUser = {
      id,
      name: fullName.trim(),
      email: cleanEmail,
      password,
      role,
      status: 'ACTIVE',
      verified: false,
      location: 'Remote',
      joinedAt: new Date().toISOString().split('T')[0],
      totalVolume: '$0',
    };

    setUsersList((prev) => [newManagedUser, ...prev]);

    const { firstName, lastName } = splitName(fullName);
    setWalletState({
      balance: role === 'CLIENT' ? 10000 : 0,
      escrowLocked: 0,
    });
    setSessionUserState(
      {
        id,
        firstName,
        lastName,
        fullName: fullName.trim(),
        email: cleanEmail,
        role,
        accountStatus: 'ACTIVE',
        emailVerified: false,
        identityVerified: false,
        twoFactorEnabled: false,
        onboardingCompleted: false,
      },
      true,
      `demo-jwt-${role.toLowerCase()}`
    );

    if (role === 'FREELANCER') {
      setFreelancerProfile((prev) => ({
        ...prev,
        fullName: fullName.trim(),
        email: cleanEmail,
        professionalTitle: metadata?.professionalTitle || prev.professionalTitle,
        skills: metadata?.skills && metadata.skills.length > 0 ? metadata.skills : prev.skills,
        experienceYears: metadata?.experienceYears ?? prev.experienceYears,
        availability: metadata?.availability || prev.availability,
      }));
    } else {
      setClientProfile((prev) => ({
        ...prev,
        contactName: fullName.trim(),
        email: cleanEmail,
        companyName: metadata?.companyName?.trim() || prev.companyName,
        website: metadata?.website?.trim() || prev.website,
        industry: metadata?.industry || prev.industry,
        companySize: metadata?.companySize || prev.companySize,
      }));
    }

    toast.success('Account Created!', `Please verify your email ${cleanEmail} to finish setup.`);
    return { success: true, userId: id };
  };

  const markEmailVerified = () => {
    updateSessionUser({ emailVerified: true, accountStatus: 'ACTIVE' });
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, verified: true, status: 'ACTIVE' } : u
      )
    );
  };

  const updateCurrentUserEmail = (newEmail: string) => {
    const clean = newEmail.trim().toLowerCase();
    if (!clean) return;
    updateSessionUser({ email: clean });
    setUsersList((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, email: clean } : u))
    );
    toast.info('Email Updated', `Verification code sent to ${clean}.`);
  };

  const resetUserPassword = (email: string, newPassword: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    setUsersList((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === clean ? { ...u, password: newPassword } : u
      )
    );
  };

  const logout = () => {
    void authService.logout();
    clearSession();
    toast.info('Signed Out', 'You have been logged out securely.');
  };

  const postJob = (
    jobData: Omit<Job, 'id' | 'postedTime' | 'proposals' | 'status'>,
    initialStatus: Job['status'] = 'OPEN'
  ): number => {
    const id = Date.now();
    const newJob: Job = {
      ...jobData,
      id,
      postedTime: 'Just now',
      proposals: '0 proposals',
      proposalsCount: 0,
      status: initialStatus,
    };
    setJobs((prev) => [newJob, ...prev]);
    toast.success(
      initialStatus === 'DRAFT' ? 'Draft Saved!' : 'Project Posted!',
      initialStatus === 'DRAFT'
        ? 'Your project draft was saved to My Projects.'
        : 'Your project is now live on the SkillBridge Marketplace.'
    );
    return id;
  };

  const updateJob = (jobId: number, patch: Partial<Job>) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
    toast.success('Project Updated', 'Your project changes have been saved.');
  };

  const toggleJobStatus = (jobId: number) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: j.status === 'OPEN' ? 'CLOSED' : 'OPEN' } : j
      )
    );
    toast.info('Project Updated', 'Project listing status updated.');
  };

  const deleteJob = (jobId: number) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    toast.info('Project Removed', 'Listing has been removed from the marketplace.');
  };

  const submitProposal = (
    jobId: number,
    coverLetter: string,
    proposedBudget: number,
    duration: string,
    extra?: {
      relevantExperience?: string;
      attachments?: { name: string; size: string }[];
      milestonesPlan?: { title: string; amount: number; duration: string }[];
    }
  ) => {
    const targetJob = jobs.find((j) => j.id === jobId);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const newProposal: ProposalRecord = {
      id: `PROP-${Date.now().toString().slice(-4)}`,
      jobId,
      jobTitle: targetJob?.title || `Project #${jobId}`,
      clientName: targetJob?.client || 'Client',
      freelancerId: currentUser.id,
      freelancerName: currentUser.name,
      coverLetter,
      proposedBudget,
      duration,
      status: 'SUBMITTED',
      submittedAt: today,
      updatedAt: today,
      relevantExperience: extra?.relevantExperience,
      attachments: extra?.attachments,
      milestonesPlan: extra?.milestonesPlan,
      clientViewed: false,
    };

    setProposals((prev) => [newProposal, ...prev]);
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              proposalsCount: (j.proposalsCount || 0) + 1,
              proposals: `${(j.proposalsCount || 0) + 1} proposals (Submitted ✓)`,
            }
          : j
      )
    );
    toast.success('Proposal Submitted!', `Budget: $${proposedBudget.toLocaleString()} • Estimated: ${duration}`);
  };

  const editProposal = (
    proposalId: string,
    patch: {
      coverLetter: string;
      proposedBudget: number;
      duration: string;
      relevantExperience?: string;
    }
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId && p.status === 'SUBMITTED'
          ? { ...p, ...patch, updatedAt: today }
          : p
      )
    );
    toast.success('Proposal Updated', 'Your updated bid details have been saved.');
  };

  const markProposalViewed = (proposalId: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, clientViewed: true } : p))
    );
  };

  const updateProposalStatus = (
    proposalId: string,
    status: ProposalStatus,
    clientResponse?: string
  ) => {
    const target = proposals.find((p) => p.id === proposalId);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              status,
              updatedAt: today,
              clientViewed: true,
              clientResponse: clientResponse ?? p.clientResponse,
            }
          : p
      )
    );

    if (status === 'ACCEPTED' && target) {
      const newContract: ContractRecord = {
        id: Date.now(),
        title: target.jobTitle,
        clientName: target.clientName,
        freelancerId: target.freelancerId,
        freelancerName: target.freelancerName,
        freelancerRole: 'Contracted Specialist',
        milestoneCurrent: 'Milestone 1: Kickoff & Architecture Setup',
        amount: target.proposedBudget,
        escrowLocked: Math.round(target.proposedBudget * 0.3),
        progress: 10,
        status: 'ACTIVE',
        dueDate: 'Dec 15, 2026',
        startedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      };
      setContracts((prev) => [newContract, ...prev]);
      setTransactions((prev) => [
        {
          id: `TXN-${Date.now().toString().slice(-4)}`,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          description: `Escrow Deposit — ${target.jobTitle}`,
          party: `${target.clientName} -> Escrow Vault`,
          amount: Math.round(target.proposedBudget * 0.3),
          fee: 0,
          type: 'ESCROW_DEPOSIT',
          status: 'LOCKED',
        },
        ...prev,
      ]);
      toast.success('Proposal Accepted!', `Contract created & initial escrow locked for ${target.freelancerName}.`);
    } else {
      toast.info('Proposal Updated', `Status changed to ${status}.`);
    }
  };

  const inviteFreelancer = (freelancerId: number, projectTitle: string, message: string) => {
    const target = freelancers.find((f) => f.id === freelancerId);
    if (!target) return;
    toast.success(
      'Invitation Sent!',
      `${target.name} was invited to "${projectTitle}". Note: "${message.slice(0, 45)}..."`
    );
  };

  const createCustomContract = (payload: {
    title: string;
    freelancerId: string;
    freelancerName: string;
    proposalId?: string;
    totalBudget: number;
    dueDate: string;
    startDate: string;
    initialMilestoneTitle?: string;
    initialEscrow?: number;
    milestones?: { title: string; amount: number; duration: string }[];
  }): number => {
    const newId = Date.now();
    const escrowAmt = payload.initialEscrow ?? Math.round(payload.totalBudget * 0.3);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const newContract: ContractRecord = {
      id: newId,
      title: payload.title,
      clientName: clientProfile.companyName || currentUser.name,
      freelancerId: payload.freelancerId,
      freelancerName: payload.freelancerName,
      freelancerRole: 'Contracted Specialist',
      milestoneCurrent: payload.initialMilestoneTitle || 'Milestone 1: Architecture & Setup',
      amount: payload.totalBudget,
      escrowLocked: escrowAmt,
      progress: 5,
      status: 'ACTIVE',
      dueDate: payload.dueDate || 'Feb 15, 2027',
      startedAt: payload.startDate || today,
      scopeSummary: `Milestone-driven engagement for ${payload.title} under SkillBridge escrow protection.`,
      paymentTerms: 'Escrow-backed milestone release upon client sign-off with 7-day UAT SLA.',
    };

    setContracts((prev) => [newContract, ...prev]);

    const sourceMilestones =
      payload.milestones && payload.milestones.length > 0
        ? payload.milestones
        : [
            { title: payload.initialMilestoneTitle || 'Milestone 1: Architecture & Setup', amount: escrowAmt, duration: 'Week 1' },
            { title: 'Milestone 2: Core Engineering & Integration', amount: Math.max(0, payload.totalBudget - escrowAmt), duration: 'Weeks 2-4' },
          ];

    const createdMilestones: Milestone[] = sourceMilestones.map((m, idx) => ({
      id: `MS-${newId}-${idx + 1}`,
      contractId: newId,
      num: idx + 1,
      title: m.title,
      amount: m.amount,
      status: idx === 0 ? 'FUNDED' : 'PENDING',
      date: `Schedule: ${m.duration}`,
      description: `Contracted deliverable phase ${idx + 1} for ${payload.title}.`,
      requirements: ['Deliver documented implementation matching contract scope', 'Complete UAT checklist'],
    }));
    setMilestones((prev) => [...createdMilestones, ...prev]);

    setWorkspaceActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        contractId: newId,
        type: 'PROJECT',
        title: `Contract Initialized (${payload.title})`,
        description: `${payload.freelancerName} contracted for $${payload.totalBudget.toLocaleString()} with $${escrowAmt.toLocaleString()} initial escrow.`,
        actor: clientProfile.companyName || currentUser.name,
        role: currentUser.role,
        timestamp: `${today} · Just now`,
      },
      ...prev,
    ]);

    if (payload.proposalId) {
      setProposals((prev) =>
        prev.map((p) =>
          p.id === payload.proposalId ? { ...p, status: 'ACCEPTED', updatedAt: today, clientViewed: true } : p
        )
      );
    }

    setTransactions((prev) => [
      {
        id: `TXN-${Date.now().toString().slice(-4)}`,
        date: today,
        description: `Escrow Deposit — ${payload.title}`,
        party: `${clientProfile.companyName || currentUser.name} -> Escrow Vault`,
        amount: escrowAmt,
        fee: 0,
        type: 'ESCROW_DEPOSIT',
        status: 'LOCKED',
      },
      ...prev,
    ]);

    toast.success('Contract Created & Sent!', `${payload.freelancerName} contracted for $${payload.totalBudget.toLocaleString()}.`);
    return newId;
  };

  const logWorkspaceActivity = (
    contractId: number,
    type: WorkspaceActivity['type'],
    title: string,
    description: string
  ) => {
    const timestamp = `${new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setWorkspaceActivities((prev) => [
      {
        id: `ACT-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        contractId,
        type,
        title,
        description,
        actor: currentUser.name,
        role: currentUser.role,
        timestamp,
      },
      ...prev,
    ]);
  };

  const completeContract = (contractId: number, review?: { rating: number; comment: string }) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId
          ? {
              ...c,
              status: 'COMPLETED',
              progress: 100,
              completedAt: today,
              clientReview: review
                ? { rating: review.rating, comment: review.comment, submittedAt: today }
                : c.clientReview,
            }
          : c
      )
    );
    logWorkspaceActivity(
      contractId,
      'PROJECT',
      'Project Marked Completed',
      review
        ? `Client finalized contract completion and submitted a ${review.rating}-star review.`
        : 'Client finalized contract completion and archived deliverables.'
    );
    toast.success('Project Completed!', 'Contract status is now COMPLETED and archival summary is ready.');
  };

  const updateContractStatus = (contractId: number, status: ContractRecord['status']) => {
    setContracts((prev) => prev.map((c) => (c.id === contractId ? { ...c, status } : c)));
    logWorkspaceActivity(contractId, 'PROJECT', `Contract Status -> ${status}`, `Contract marked ${status}.`);
    toast.info('Contract Status Updated', `Contract is now ${status}.`);
  };

  const updateFreelancerProfile = (data: Partial<FreelancerProfileData>) => {
    setFreelancerProfile((prev) => {
      const next = { ...prev, ...data };
      if (currentUser.role === 'FREELANCER' && data.fullName) {
        const { firstName, lastName } = splitName(data.fullName);
        updateSessionUser({ firstName, lastName, fullName: data.fullName });
      }
      return next;
    });
    toast.success('Profile Saved!', 'Your freelancer profile and portfolio were updated.');
  };

  const updateClientProfile = (data: Partial<ClientProfileData>) => {
    setClientProfile((prev) => {
      const next = { ...prev, ...data };
      if (currentUser.role === 'CLIENT' && data.companyName) {
        const { firstName, lastName } = splitName(data.companyName);
        updateSessionUser({ firstName, lastName, fullName: data.companyName });
      }
      return next;
    });
    toast.success('Company Profile Saved!', 'Organization details updated across client portals.');
  };

  const moveTask = (taskId: string, targetCol: string, contractId = 1) => {
    let movedTask: TaskItem | null = null;
    const newTasks: Record<string, TaskItem[]> = { ...tasks };

    for (const col of Object.keys(newTasks)) {
      const idx = newTasks[col].findIndex((t) => t.id === taskId);
      if (idx !== -1) {
        movedTask = {
          ...newTasks[col][idx],
          activity: [
            {
              id: `TA-${Date.now()}`,
              action: `Moved to ${targetCol.replace('_', ' ')}`,
              actor: currentUser.name,
              time: 'Just now',
            },
            ...(newTasks[col][idx].activity || []),
          ],
        };
        newTasks[col] = newTasks[col].filter((t) => t.id !== taskId);
        break;
      }
    }

    if (movedTask && newTasks[targetCol]) {
      newTasks[targetCol] = [movedTask, ...newTasks[targetCol]];
      setTasks(newTasks);
      logWorkspaceActivity(
        movedTask.contractId || contractId,
        'TASK',
        `Task ${movedTask.id} Moved to ${targetCol.replace('_', ' ')}`,
        movedTask.title
      );
      toast.info('Task Moved', `"${movedTask.title}" shifted to ${targetCol.replace('_', ' ')}`);
    }
  };

  const addTask = (col: string, taskData: Omit<TaskItem, 'id' | 'commentsCount' | 'filesCount'>) => {
    const id = `TASK-${Math.floor(100 + Math.random() * 900)}`;
    const newTask: TaskItem = {
      ...taskData,
      id,
      commentsCount: 0,
      filesCount: 0,
      comments: [],
      attachments: [],
      activity: [
        {
          id: `TA-${Date.now()}`,
          action: `Created in ${col.replace('_', ' ')}`,
          actor: currentUser.name,
          time: 'Just now',
        },
      ],
    };
    setTasks((prev) => ({
      ...prev,
      [col]: [newTask, ...(prev[col] || [])],
    }));
    logWorkspaceActivity(
      taskData.contractId || 1,
      'TASK',
      `Created ${id}: ${taskData.title}`,
      `Assigned to ${taskData.assignee} (${taskData.priority} priority).`
    );
    toast.success('Task Created!', `Added ${id} to ${col.replace('_', ' ')}`);
  };

  const updateTask = (taskId: string, patch: Partial<TaskItem>) => {
    setTasks((prev) => {
      const next: Record<string, TaskItem[]> = {};
      for (const col of Object.keys(prev)) {
        next[col] = prev[col].map((t) =>
          t.id === taskId
            ? {
                ...t,
                ...patch,
                activity: [
                  {
                    id: `TA-${Date.now()}`,
                    action: 'Updated task details',
                    actor: currentUser.name,
                    time: 'Just now',
                  },
                  ...(t.activity || []),
                ],
              }
            : t
        );
      }
      return next;
    });
    toast.success('Task Updated', `Saved changes to ${taskId}.`);
  };

  const addTaskComment = (taskId: string, text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTasks((prev) => {
      const next: Record<string, TaskItem[]> = {};
      for (const col of Object.keys(prev)) {
        next[col] = prev[col].map((t) =>
          t.id === taskId
            ? {
                ...t,
                commentsCount: (t.commentsCount || 0) + 1,
                comments: [
                  ...(t.comments || []),
                  {
                    id: `TC-${Date.now()}`,
                    author: currentUser.name,
                    role: currentUser.role,
                    text: text.trim(),
                    timestamp: `Today · ${now}`,
                  },
                ],
                activity: [
                  {
                    id: `TA-${Date.now()}`,
                    action: 'Posted comment',
                    actor: currentUser.name,
                    time: now,
                  },
                  ...(t.activity || []),
                ],
              }
            : t
        );
      }
      return next;
    });
    toast.success('Comment Posted', `Comment added to ${taskId}.`);
  };

  const addTaskAttachment = (taskId: string, name: string, size: string) => {
    setTasks((prev) => {
      const next: Record<string, TaskItem[]> = {};
      for (const col of Object.keys(prev)) {
        next[col] = prev[col].map((t) =>
          t.id === taskId
            ? {
                ...t,
                filesCount: (t.filesCount || 0) + 1,
                attachments: [
                  ...(t.attachments || []),
                  { id: `TF-${Date.now()}`, name, size },
                ],
                activity: [
                  {
                    id: `TA-${Date.now()}`,
                    action: `Attached ${name}`,
                    actor: currentUser.name,
                    time: 'Just now',
                  },
                  ...(t.activity || []),
                ],
              }
            : t
        );
      }
      return next;
    });
    toast.success('File Attached', `"${name}" attached to ${taskId}.`);
  };

  const deleteTask = (col: string, taskId: string, contractId = 1) => {
    setTasks((prev) => ({
      ...prev,
      [col]: (prev[col] || []).filter((t) => t.id !== taskId),
    }));
    logWorkspaceActivity(contractId, 'TASK', `Deleted ${taskId}`, `Removed from ${col.replace('_', ' ')} column.`);
    toast.info('Task Deleted', `Removed ${taskId}`);
  };

  const matchesMilestone = (m: Milestone, num: number, contractId?: number) =>
    m.num === num && (contractId === undefined || (m.contractId ?? 1) === contractId);

  const addMilestone = (
    contractId: number,
    payload: { title: string; description: string; amount: number; date: string; requirements?: string[] }
  ) => {
    const existingForContract = milestones.filter((m) => (m.contractId ?? 1) === contractId);
    const nextNum =
      existingForContract.length > 0
        ? Math.max(...existingForContract.map((m) => m.num)) + 1
        : 1;
    const newMilestone: Milestone = {
      id: `MS-${contractId}-${nextNum}`,
      contractId,
      num: nextNum,
      title: payload.title,
      description: payload.description,
      amount: payload.amount,
      status: 'PENDING',
      date: payload.date,
      requirements: payload.requirements || ['Complete deliverable according to agreed spec'],
    };
    setMilestones((prev) => [...prev, newMilestone]);
    logWorkspaceActivity(
      contractId,
      'MILESTONE',
      `Milestone ${nextNum} Created`,
      `${payload.title} ($${payload.amount.toLocaleString()})`
    );
    toast.success('Milestone Added!', `Milestone ${nextNum} added with PENDING status.`);
  };

  const updateMilestoneItem = (num: number, patch: Partial<Milestone>, contractId = 1) => {
    setMilestones((prev) =>
      prev.map((m) => (matchesMilestone(m, num, contractId) ? { ...m, ...patch } : m))
    );
    logWorkspaceActivity(contractId, 'MILESTONE', `Milestone ${num} Updated`, patch.title || 'Updated schedule or amount.');
    toast.success('Milestone Updated', `Milestone ${num} details saved.`);
  };

  const fundMilestone = (num: number, contractId = 1) => {
    const target = milestones.find((m) => matchesMilestone(m, num, contractId));
    if (!target) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) => (matchesMilestone(m, num, contractId) ? { ...m, status: 'FUNDED' } : m))
    );
    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId ? { ...c, escrowLocked: c.escrowLocked + target.amount } : c
      )
    );
    setTransactions((prev) => [
      {
        id: `TXN-${Date.now().toString().slice(-4)}`,
        date: today,
        description: `Milestone ${num} Escrow Deposit — ${target.title}`,
        party: `${currentUser.name} -> Escrow Vault`,
        amount: target.amount,
        fee: 0,
        type: 'ESCROW_DEPOSIT',
        status: 'LOCKED',
      },
      ...prev,
    ]);
    logWorkspaceActivity(
      contractId,
      'PAYMENT',
      `Milestone ${num} Funded ($${target.amount.toLocaleString()})`,
      `${target.title} funded into protected escrow.`
    );
    toast.success('Milestone Funded!', `$${target.amount.toLocaleString()} locked in escrow. Freelancer can now start work.`);
  };

  const startMilestone = (num: number, contractId = 1) => {
    const target = milestones.find((m) => matchesMilestone(m, num, contractId));
    if (!target) return;
    setMilestones((prev) =>
      prev.map((m) => (matchesMilestone(m, num, contractId) ? { ...m, status: 'IN_PROGRESS' } : m))
    );
    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId ? { ...c, milestoneCurrent: `Milestone ${num}: ${target.title}` } : c
      )
    );
    logWorkspaceActivity(
      contractId,
      'MILESTONE',
      `Milestone ${num} Started`,
      `${currentUser.name} began working on ${target.title}.`
    );
    toast.success('Milestone Started!', `Milestone ${num} is now IN PROGRESS.`);
  };

  const submitDeliverable = (num: number, notes: string, url: string, contractId = 1) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) =>
        matchesMilestone(m, num, contractId)
          ? {
              ...m,
              status: 'UNDER_REVIEW',
              deliverableNotes: notes,
              deliverableUrl: url,
              submittedAt: today,
              submissionsHistory: [
                {
                  id: `SUB-${Date.now()}`,
                  submittedAt: today,
                  notes,
                  url,
                  files: m.deliverableFiles || [],
                  status: 'UNDER_REVIEW',
                },
                ...(m.submissionsHistory || []),
              ],
            }
          : m
      )
    );
    logWorkspaceActivity(
      contractId,
      'DELIVERABLE',
      `Milestone ${num} Submitted for Review`,
      notes.slice(0, 100) || 'Deliverable package submitted to client.'
    );
    toast.success('Deliverable Submitted!', `Milestone ${num} submitted for client review.`);
  };

  const submitMilestoneWork = (
    num: number,
    payload: {
      description: string;
      githubUrl?: string;
      liveDemoUrl?: string;
      notes?: string;
      files: string[];
      isDraft?: boolean;
    },
    contractId = 1
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    if (payload.isDraft) {
      setMilestones((prev) =>
        prev.map((m) =>
          matchesMilestone(m, num, contractId)
            ? {
                ...m,
                deliverableNotes: [payload.description, payload.notes].filter(Boolean).join('\n\n'),
                githubUrl: payload.githubUrl,
                liveDemoUrl: payload.liveDemoUrl,
                deliverableFiles: payload.files,
              }
            : m
        )
      );
      toast.info('Deliverable Draft Saved', `Saved submission draft for Milestone ${num}.`);
      return;
    }

    const mergedNotes = [payload.description, payload.notes].filter(Boolean).join('\n\n');
    setMilestones((prev) =>
      prev.map((m) =>
        matchesMilestone(m, num, contractId)
          ? {
              ...m,
              status: 'UNDER_REVIEW',
              deliverableNotes: mergedNotes,
              githubUrl: payload.githubUrl,
              liveDemoUrl: payload.liveDemoUrl,
              deliverableUrl: payload.liveDemoUrl || payload.githubUrl || m.deliverableUrl,
              deliverableFiles: payload.files,
              submittedAt: today,
              submissionsHistory: [
                {
                  id: `SUB-${Date.now()}`,
                  submittedAt: today,
                  notes: mergedNotes,
                  url: payload.liveDemoUrl,
                  githubUrl: payload.githubUrl,
                  files: payload.files,
                  status: 'UNDER_REVIEW',
                },
                ...(m.submissionsHistory || []),
              ],
            }
          : m
      )
    );
    payload.files.forEach((f) => {
      setWorkspaceFiles((prev) => [
        {
          id: `FILE-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          contractId,
          name: f,
          size: '420 KB',
          category: 'Deliverable',
          uploadedBy: currentUser.name,
          uploadedAt: today,
        },
        ...prev,
      ]);
    });
    logWorkspaceActivity(
      contractId,
      'DELIVERABLE',
      `Milestone ${num} Deliverable Submitted`,
      `Submitted package with ${payload.files.length} file(s) -> Status: UNDER REVIEW.`
    );
    toast.success('Submitted for Review!', `Milestone ${num} moved to UNDER REVIEW.`);
  };

  const requestMilestoneRevision = (
    num: number,
    revisionNotes: string,
    revisionDeadline: string,
    contractId = 1
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) =>
        matchesMilestone(m, num, contractId)
          ? {
              ...m,
              status: 'REVISION_REQUESTED',
              revisionNotes,
              revisionDeadline,
              comments: [
                ...(m.comments || []),
                {
                  id: `MC-${Date.now()}`,
                  author: currentUser.name,
                  role: 'CLIENT',
                  text: `Revision Requested (Due ${revisionDeadline}): ${revisionNotes}`,
                  time: today,
                },
              ],
              submissionsHistory: (m.submissionsHistory || []).map((s, idx) =>
                idx === 0 ? { ...s, status: 'REVISION_REQUESTED', clientFeedback: revisionNotes } : s
              ),
            }
          : m
      )
    );
    logWorkspaceActivity(
      contractId,
      'DELIVERABLE',
      `Revision Requested on Milestone ${num}`,
      `${revisionNotes} (Deadline: ${revisionDeadline})`
    );
    toast.info('Revision Requested', `Freelancer notified for Milestone ${num} updates by ${revisionDeadline}.`);
  };

  const resubmitMilestoneWork = (
    num: number,
    payload: {
      description: string;
      githubUrl?: string;
      liveDemoUrl?: string;
      notes?: string;
      files: string[];
    },
    contractId = 1
  ) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const mergedNotes = [payload.description, payload.notes].filter(Boolean).join('\n\n');
    setMilestones((prev) =>
      prev.map((m) =>
        matchesMilestone(m, num, contractId)
          ? {
              ...m,
              status: 'RESUBMITTED',
              deliverableNotes: mergedNotes,
              githubUrl: payload.githubUrl || m.githubUrl,
              liveDemoUrl: payload.liveDemoUrl || m.liveDemoUrl,
              deliverableUrl: payload.liveDemoUrl || payload.githubUrl || m.deliverableUrl,
              deliverableFiles: payload.files.length > 0 ? payload.files : m.deliverableFiles,
              submittedAt: today,
              submissionsHistory: [
                {
                  id: `SUB-${Date.now()}`,
                  submittedAt: today,
                  notes: mergedNotes,
                  url: payload.liveDemoUrl || m.liveDemoUrl,
                  githubUrl: payload.githubUrl || m.githubUrl,
                  files: payload.files.length > 0 ? payload.files : m.deliverableFiles || [],
                  status: 'RESUBMITTED',
                },
                ...(m.submissionsHistory || []),
              ],
            }
          : m
      )
    );
    logWorkspaceActivity(
      contractId,
      'DELIVERABLE',
      `Revised Work Resubmitted for Milestone ${num}`,
      mergedNotes.slice(0, 120) || 'Revised deliverables uploaded.'
    );
    toast.success('Revised Work Submitted!', `Milestone ${num} resubmitted for client approval.`);
  };

  const addMilestoneComment = (num: number, text: string, contractId = 1) => {
    if (!text.trim()) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setMilestones((prev) =>
      prev.map((m) =>
        matchesMilestone(m, num, contractId)
          ? {
              ...m,
              comments: [
                ...(m.comments || []),
                {
                  id: `MC-${Date.now()}`,
                  author: currentUser.name,
                  role: currentUser.role,
                  text: text.trim(),
                  time: today,
                },
              ],
            }
          : m
      )
    );
    toast.success('Comment Sent', `Added note to Milestone ${num}.`);
  };

  const approveMilestone = (num: number, contractId = 1) => {
    const target = milestones.find((m) => matchesMilestone(m, num, contractId));
    if (!target) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const updatedContractMilestones = milestones.map((m) =>
      matchesMilestone(m, num, contractId)
        ? {
            ...m,
            status: 'COMPLETED' as MilestoneLifecycleStatus,
            date: `Approved & Paid ${today}`,
            submissionsHistory: (m.submissionsHistory || []).map((s, idx) =>
              idx === 0 ? { ...s, status: 'APPROVED', clientFeedback: s.clientFeedback || 'Approved & Payment Released' } : s
            ),
          }
        : m
    );
    setMilestones(updatedContractMilestones);

    const sameContract = updatedContractMilestones.filter((m) => (m.contractId ?? 1) === contractId);
    const doneCount = sameContract.filter((m) => m.status === 'COMPLETED').length;
    const progressPct = sameContract.length > 0 ? Math.round((doneCount / sameContract.length) * 100) : 100;

    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId
          ? {
              ...c,
              progress: progressPct,
              escrowLocked: Math.max(0, c.escrowLocked - target.amount),
            }
          : c
      )
    );

    setWalletState((prev) => ({
      balance: currentUser.role === 'FREELANCER' ? prev.balance + target.amount : prev.balance,
      escrowLocked: Math.max(0, prev.escrowLocked - target.amount),
    }));
    setTransactions((prev) => [
      {
        id: `TXN-${Date.now().toString().slice(-4)}`,
        date: today,
        description: `Milestone ${num} Release — ${target.title}`,
        party: `Escrow Vault -> Freelancer`,
        amount: target.amount,
        fee: Math.round(target.amount * 0.1),
        type: 'MILESTONE_RELEASE',
        status: 'RELEASED',
      },
      ...prev,
    ]);
    logWorkspaceActivity(
      contractId,
      'PAYMENT',
      `Milestone ${num} Approved & $${target.amount.toLocaleString()} Released`,
      `${target.title} marked COMPLETED and escrow released.`
    );
    toast.success('Milestone Approved!', `$${target.amount.toLocaleString()} escrow released.`);
  };

  const uploadWorkspaceFile = (contractId: number, name: string, size: string, category: string) => {
    const newFile: WorkspaceFile = {
      id: `FILE-${Date.now()}`,
      contractId,
      name,
      size,
      category,
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    };
    setWorkspaceFiles((prev) => [newFile, ...prev]);
    logWorkspaceActivity(contractId, 'FILE', `Uploaded ${name}`, `${category} (${size}) uploaded by ${currentUser.name}.`);
    toast.success('Asset Uploaded!', `"${name}" added to the encrypted project vault.`);
  };

  const deleteWorkspaceFile = (fileId: string, contractId = 1) => {
    const target = workspaceFiles.find((f) => f.id === fileId);
    setWorkspaceFiles((prev) => prev.filter((f) => f.id !== fileId));
    if (target) {
      logWorkspaceActivity(target.contractId || contractId, 'FILE', `Deleted ${target.name}`, 'Removed from workspace vault.');
    }
    toast.info('File Removed', 'Asset deleted from workspace vault.');
  };

  const addPaymentMethod = (payload: Omit<PaymentMethodItem, 'id' | 'verified'>) => {
    const cleanDigits = payload.maskedIdentifier.trim();
    const masked =
      cleanDigits.includes('*') || cleanDigits.includes('@')
        ? cleanDigits
        : `**** ${cleanDigits.slice(-4).padStart(4, '0')}`;
    const newPm: PaymentMethodItem = {
      ...payload,
      id: `PM-${Date.now().toString().slice(-4)}`,
      maskedIdentifier: masked,
      verified: true,
    };
    setPaymentMethods((prev) =>
      payload.isDefault
        ? [newPm, ...prev.map((m) => ({ ...m, isDefault: false }))]
        : [newPm, ...prev]
    );
    toast.success('Payment Method Added', `${payload.label} (${masked}) saved securely.`);
  };

  const updatePaymentMethod = (id: string, patch: Partial<PaymentMethodItem>) => {
    setPaymentMethods((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    toast.success('Payment Method Updated', 'Saved changes to billing/payout method.');
  };

  const removePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((m) => m.id !== id));
    toast.info('Payment Method Removed', 'Method removed from your account.');
  };

  const setDefaultPaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })));
    toast.success('Default Updated', 'Primary payment/payout method changed.');
  };

  const processMilestonePayment = (payload: {
    milestoneNum: number;
    contractId?: number;
    amount: number;
    fee: number;
    paymentMethodLabel: string;
    simulateSuccess: boolean;
  }): { transactionId: string; success: boolean; contractId: number } => {
    const cid = payload.contractId ?? 1;
    const contract = contracts.find((c) => c.id === cid) || contracts[0];
    const targetMilestone = milestones.find((m) => matchesMilestone(m, payload.milestoneNum, cid));
    const txnId = `TXN-${Date.now().toString().slice(-4)}`;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    if (!payload.simulateSuccess) {
      setTransactions((prev) => [
        {
          id: txnId,
          date: today,
          description: `Failed Escrow Charge — Milestone ${payload.milestoneNum}`,
          party: `${currentUser.name} -> Escrow Vault`,
          amount: payload.amount,
          fee: payload.fee,
          type: 'ESCROW_DEPOSIT',
          status: 'FAILED',
          projectTitle: contract?.title,
          contractId: cid,
          milestoneNum: payload.milestoneNum,
          milestoneTitle: targetMilestone?.title,
          paymentMethod: payload.paymentMethodLabel,
        },
        ...prev,
      ]);
      toast.error('Payment Declined', 'Simulated gateway test failure recorded. You can retry checkout.');
      return { transactionId: txnId, success: false, contractId: cid };
    }

    setMilestones((prev) =>
      prev.map((m) => (matchesMilestone(m, payload.milestoneNum, cid) ? { ...m, status: 'FUNDED' } : m))
    );
    setContracts((prev) =>
      prev.map((c) => (c.id === cid ? { ...c, escrowLocked: c.escrowLocked + payload.amount } : c))
    );
    setWalletState((prev) => ({
      escrowLocked: prev.escrowLocked + payload.amount,
      balance: Math.max(0, prev.balance - (payload.amount + payload.fee)),
    }));
    setTransactions((prev) => [
      {
        id: txnId,
        date: today,
        description: `Escrow Deposit — Milestone ${payload.milestoneNum}: ${targetMilestone?.title || 'Project Phase'}`,
        party: `${currentUser.name} -> Escrow Vault`,
        amount: payload.amount,
        fee: payload.fee,
        type: 'ESCROW_DEPOSIT',
        status: 'LOCKED',
        projectTitle: contract?.title,
        contractId: cid,
        milestoneNum: payload.milestoneNum,
        milestoneTitle: targetMilestone?.title,
        paymentMethod: payload.paymentMethodLabel,
        invoiceNumber: `INV-2026-${txnId.replace('TXN-', '')}`,
      },
      ...prev,
    ]);
    logWorkspaceActivity(
      cid,
      'PAYMENT',
      `Milestone ${payload.milestoneNum} Funded ($${payload.amount.toLocaleString()})`,
      `Checkout completed via ${payload.paymentMethodLabel} (${txnId}).`
    );
    toast.success('Payment Confirmed!', `$${payload.amount.toLocaleString()} locked in SkillBridge Escrow.`);
    return { transactionId: txnId, success: true, contractId: cid };
  };

  const requestWithdrawal = (amount: number, method: string): string | null => {
    if (amount <= 0 || amount > currentUser.balance) {
      toast.error('Invalid Amount', 'Withdrawal exceeds your available balance.');
      return null;
    }
    const txnId = `TXN-${Date.now().toString().slice(-4)}`;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    setWalletState((prev) => ({ ...prev, balance: prev.balance - amount }));
    setTransactions((prev) => [
      {
        id: txnId,
        date: today,
        description: `Payout Withdrawal via ${method}`,
        party: currentUser.name,
        amount,
        fee: 0,
        type: 'WITHDRAWAL',
        status: 'COMPLETED',
        paymentMethod: method,
        invoiceNumber: `RCT-2026-${txnId.replace('TXN-', '')}`,
      },
      ...prev,
    ]);
    toast.success('Payout Initiated!', `$${amount.toLocaleString()} queued for transfer via ${method}.`);
    return txnId;
  };

  const depositEscrow = (amount: number, projectTitle: string) => {
    if (amount <= 0) return;
    setWalletState((prev) => ({ ...prev, escrowLocked: prev.escrowLocked + amount }));
    setTransactions((prev) => [
      {
        id: `TXN-${Date.now().toString().slice(-4)}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        description: `Escrow Deposit — ${projectTitle}`,
        party: `${currentUser.name} -> Escrow Vault`,
        amount,
        fee: 0,
        type: 'ESCROW_DEPOSIT',
        status: 'LOCKED',
      },
      ...prev,
    ]);
    toast.success('Escrow Funded!', `$${amount.toLocaleString()} locked safely for ${projectTitle}.`);
  };

  const toggleUserStatus = (userId: string) => {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED' }
          : u
      )
    );
    toast.info('User Status Updated', `Updated governance status for ${userId}.`);
  };

  const updateManagedUser = (userId: string, patch: Partial<ManagedUser>) => {
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, ...patch } : u)));
    toast.success('User Profile Updated', `Saved admin edits for ${userId}.`);
  };

  const setManagedUserStatus = (
    userId: string,
    status: AccountStatus,
    reason?: string,
    suspensionUntil?: string
  ) => {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status,
              suspensionReason: reason ?? u.suspensionReason,
              suspensionUntil: suspensionUntil ?? u.suspensionUntil,
            }
          : u
      )
    );
    toast.info('Account Status Updated', `${userId} set to ${status}.`);
  };

  const deleteManagedUser = (userId: string) => {
    setUsersList((prev) => prev.filter((u) => u.id !== userId));
    toast.error('Account Deleted', `Removed ${userId} from active directory.`);
  };

  const verifyUserAccount = (userId: string) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, verified: true, status: 'ACTIVE' } : u))
    );
    toast.success('Account Verified', `Verified badge granted to ${userId}.`);
  };

  const moderateJob = (jobId: number, status: Job['status']) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
    toast.info('Project Moderation Updated', `Job #${jobId} marked ${status}.`);
  };

  const approveWithdrawal = (txnId: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === txnId ? { ...t, status: 'COMPLETED' } : t))
    );
    toast.success('Withdrawal Approved', `Released payout ${txnId} for settlement.`);
  };

  const rejectWithdrawal = (txnId: string, reason = 'Failed compliance payout check') => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txnId ? { ...t, status: 'FAILED', description: `${t.description} (${reason})` } : t
      )
    );
    toast.error('Withdrawal Rejected', `${txnId} flagged & returned to ledger review.`);
  };

  const processRefundRequest = (
    refundId: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string
  ) => {
    const req = refundRequests.find((r) => r.id === refundId);
    setRefundRequests((prev) =>
      prev.map((r) =>
        r.id === refundId
          ? { ...r, status: decision, resolutionNote: note ?? r.resolutionNote }
          : r
      )
    );
    if (decision === 'APPROVED' && req) {
      setTransactions((prev) => [
        {
          id: `TXN-${Date.now().toString().slice(-4)}`,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          description: `Escrow Refund Approved — ${req.projectTitle}`,
          party: `${req.clientName} (Refund Credit)`,
          amount: req.amount,
          fee: 0,
          type: 'REFUND',
          status: 'REFUNDED',
          projectTitle: req.projectTitle,
          invoiceNumber: req.id,
        },
        ...prev,
      ]);
      toast.success('Refund Approved', `$${req.amount.toLocaleString()} credited to ${req.clientName}.`);
    } else {
      toast.info('Refund Request Rejected', `Closed ${refundId}.`);
    }
  };

  const suspendAccount = (accountId: string) => {
    setFlaggedAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, status: 'SUSPENDED' } : acc))
    );
    setUsersList((prev) =>
      prev.map((u) => (u.id === accountId ? { ...u, status: 'SUSPENDED' } : u))
    );
    toast.error('Account Suspended', `Account ${accountId} is now blocked from transactions.`);
  };

  const dismissFlag = (accountId: string) => {
    setFlaggedAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, status: 'DISMISSED' } : acc))
    );
    toast.info('Alert Dismissed', `Risk flag for ${accountId} marked as false positive.`);
  };

  const approveVerification = (id: number) => {
    setPendingVerifications((prev) => prev.filter((item) => item.id !== id));
    toast.success('Verification Approved', 'User received verified blue checkmark badge.');
  };

  const rejectVerification = (id: number) => {
    setPendingVerifications((prev) => prev.filter((item) => item.id !== id));
    toast.info('Verification Rejected', 'User notified to upload valid government documents.');
  };

  const submitSecurityReport = (payload: {
    reportType: ReportType;
    targetType: SecurityReport['targetType'];
    targetId?: string;
    targetName: string;
    description: string;
    evidenceFiles: string[];
  }): string => {
    const id = `RPT-${Math.floor(4100 + Math.random() * 5800)}`;
    const lowerDesc = payload.description.toLowerCase();
    const highRiskKeywords = ['telegram', 'whatsapp', 'crypto', 'wire transfer', 'gift card', 'outside platform'];
    const hits = highRiskKeywords.filter((k) => lowerDesc.includes(k)).length;
    const initialScore = Math.min(95, 20 + hits * 22);
    const initialSeverity: 'LOW' | 'MEDIUM' | 'HIGH' =
      initialScore >= 65 ? 'HIGH' : initialScore >= 35 ? 'MEDIUM' : 'LOW';
    const nowLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }) + ' · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newReport: SecurityReport = {
      id,
      reportType: payload.reportType,
      targetType: payload.targetType,
      targetId: payload.targetId,
      targetName: payload.targetName.trim() || 'Unspecified Target',
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      reporterRole: currentUser.role,
      description: payload.description.trim(),
      evidenceFiles: payload.evidenceFiles,
      aiRiskScore: initialScore,
      aiSeverity: initialSeverity,
      status: 'SUBMITTED',
      submittedAt: nowLabel,
    };

    setSecurityReports((prev) => [newReport, ...prev]);

    void aiService
      .analyzeProjectScamRisk(payload.description, 0)
      .then((res) => {
        setSecurityReports((prev) =>
          prev.map((rpt) =>
            rpt.id === id
              ? { ...rpt, aiRiskScore: res.data.riskScore, aiSeverity: res.data.severity }
              : rpt
          )
        );
      })
      .catch(() => {
        // Keep heuristic initial score if AI gateway is rate-limited
      });

    if (
      initialScore >= 38 ||
      payload.reportType === 'OFF_PLATFORM_PAYMENT' ||
      payload.reportType === 'SCAM_PROJECT'
    ) {
      setFlaggedAccounts((prev) => [
        {
          id,
          user: newReport.targetName,
          role: newReport.targetType === 'PROJECT' ? 'Project Listing' : 'Account / Party',
          riskLevel: initialScore >= 65 ? 'HIGH' : 'MEDIUM',
          reason: `User Security Report (${payload.reportType.replace(/_/g, ' ')}): ${newReport.description.slice(0, 96)}`,
          aiConfidence: `${Math.max(initialScore, 78)}% confidence`,
          status: 'ACTIVE',
          date: 'Just now',
        },
        ...prev,
      ]);
    }

    toast.success('Report Submitted', `Reference ${id} sent to SkillBridge Trust & Safety Queue.`);
    return id;
  };

  const updateSecurityReportStatus = (
    reportId: string,
    status: ReportStatus,
    resolutionNotes?: string
  ) => {
    setSecurityReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status,
              resolutionNotes: resolutionNotes ?? r.resolutionNotes,
            }
          : r
      )
    );
    toast.info('Report Status Updated', `${reportId} marked as ${status.replace(/_/g, ' ')}.`);
  };

  const markThreadRead = (threadId: string) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  };

  const sendMessage = (
    content: string,
    attachmentName?: string,
    extra?: {
      attachmentType?: ChatMessage['attachmentType'];
      attachmentSize?: string;
      replyTo?: ChatMessage['replyTo'];
    }
  ) => {
    if (!content.trim() && !attachmentName) return;
    const thread = chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const myMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      threadId: activeThreadId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      content: content.trim() || `Shared attachment: ${attachmentName}`,
      attachmentName,
      attachmentType: attachmentName ? extra?.attachmentType || 'FILE' : undefined,
      attachmentSize: extra?.attachmentSize || (attachmentName ? '340 KB' : undefined),
      replyTo: extra?.replyTo,
      reactions: [],
      readReceipt: true,
      timestamp: nowTime,
      isMe: true,
    };
    setMessages((prev) => [...prev, myMsg]);
    setChatThreads((prev) =>
      prev.map((t) => (t.id === activeThreadId ? { ...t, lastTime: nowTime, unreadCount: 0 } : t))
    );

    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const replyMsg: ChatMessage = {
        id: `MSG-${Date.now() + 1}`,
        threadId: activeThreadId,
        senderId: thread.id,
        senderName: `${thread.participantName} (${thread.company})`,
        senderRole: thread.roleLabel,
        content: attachmentName
          ? `Received "${attachmentName}"! Reviewing it inside the workspace now.`
          : `Got your update, ${currentUser.name.split(' ')[0]}! Checking the milestone status right now.`,
        readReceipt: true,
        reactions: [],
        timestamp: replyTime,
        isMe: false,
      };
      setMessages((prev) => [...prev, replyMsg]);
    }, 800);
  };

  const toggleMessageReaction = (messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const current = m.reactions || [];
        const next = current.includes(emoji)
          ? current.filter((r) => r !== emoji)
          : [...current, emoji];
        return { ...m, reactions: next };
      })
    );
  };

  const deleteMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    toast.info('Message Deleted', 'Removed message from conversation.');
  };

  const scheduleMeeting = (
    title: string,
    participantName: string,
    scheduledFor: string,
    extra?: {
      contractId?: number;
      projectName?: string;
      date?: string;
      startTime?: string;
      duration?: string;
      description?: string;
      requestType?: 'SCHEDULED' | 'REQUEST';
    }
  ): string => {
    const id = `MTG-${Date.now().toString().slice(-4)}`;
    const newMeeting: MeetingItem = {
      id,
      title,
      roomCode: `sb-${Math.random().toString(36).substring(2, 7)}`,
      participantName,
      participantRole: 'Project Stakeholder',
      contractId: extra?.contractId ?? contracts[0]?.id ?? 1,
      projectName: extra?.projectName || contracts[0]?.title || 'SkillBridge Workspace',
      date: extra?.date,
      startTime: extra?.startTime,
      duration: extra?.duration || '30 mins',
      description: extra?.description,
      requestType: extra?.requestType || 'SCHEDULED',
      scheduledFor,
      status: 'UPCOMING',
    };
    setMeetings((prev) => [newMeeting, ...prev]);
    const meetingDate = extra?.date && /^\d{4}-\d{2}-\d{2}$/.test(extra.date) ? extra.date : '2026-12-16';
    setCalendarEvents((prev) => [
      {
        id: `EVT-${Date.now().toString().slice(-4)}`,
        title,
        category: 'MEETING',
        date: meetingDate,
        time: extra?.startTime || '02:00 PM',
        contractId: newMeeting.contractId,
        projectTitle: newMeeting.projectName || 'SkillBridge Workspace',
        description: extra?.description || `Scheduled session with ${participantName} (${newMeeting.duration})`,
        locationOrLink: `/meetings/${id}`,
      },
      ...prev,
    ]);
    toast.success('Meeting Scheduled!', `${title} with ${participantName} (${scheduledFor})`);
    return id;
  };

  const updateMeetingStatus = (
    meetingId: string,
    status: MeetingItem['status'],
    rescheduleTo?: string
  ) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              status,
              scheduledFor: rescheduleTo || m.scheduledFor,
            }
          : m
      )
    );
    toast.info(
      'Meeting Updated',
      rescheduleTo ? `Rescheduled to ${rescheduleTo}.` : `Meeting status set to ${status}.`
    );
  };

  const generateMeetingSummary = (meetingId: string) => {
    const meeting = meetings.find((m) => m.id === meetingId);
    if (!meeting) return;
    const summaryObj: MeetingAiSummary = {
      generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      summary: `AI Synthesis for "${meeting.title}" with ${meeting.participantName}: Confirmed deliverable milestones, API security review criteria, and escrow release readiness.`,
      discussionPoints: [
        `Reviewed implementation velocity for ${meeting.projectName || 'active project'}`,
        'Verified dark/light UI conformance and API error boundaries',
        'Aligned on automated regression testing prior to escrow sign-off',
      ],
      decisions: [
        'Approve staged integration deployment before final UAT sign-off',
        'Trigger milestone escrow release immediately upon reviewer approval',
      ],
      actionItems: [
        {
          id: `MAI-${Date.now()}-1`,
          title: `Finalize deliverables from ${meeting.title}`,
          assignee: currentUser.name,
          deadline: 'Nov 16',
          priority: 'HIGH',
        },
        {
          id: `MAI-${Date.now()}-2`,
          title: `Confirm staging verification checklist with ${meeting.participantName}`,
          assignee: meeting.participantName,
          deadline: 'Nov 18',
          priority: 'MEDIUM',
        },
      ],
      tasksCreated: meeting.aiSummary?.tasksCreated ?? false,
    };

    setMeetings((prev) =>
      prev.map((m) => (m.id === meetingId ? { ...m, aiSummary: summaryObj } : m))
    );
    toast.success('AI Summary Generated!', 'Action items and decisions extracted.');
  };

  const createTasksFromMeetingSummary = (meetingId: string, contractId?: number): number => {
    const meeting = meetings.find((m) => m.id === meetingId);
    if (!meeting?.aiSummary) return 0;
    const targetContractId = contractId ?? meeting.contractId ?? 1;
    let count = 0;

    meeting.aiSummary.actionItems.forEach((item) => {
      addTask('TODO', {
        contractId: targetContractId,
        title: item.title,
        description: `Action item auto-created from AI Meeting Summary ("${meeting.title}").`,
        priority: item.priority,
        assignee: item.assignee,
        dueDate: item.deadline,
        milestone: 'Milestone 2',
      });
      count += 1;
    });

    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId && m.aiSummary
          ? { ...m, aiSummary: { ...m.aiSummary, tasksCreated: true } }
          : m
      )
    );
    toast.success('Kanban Tasks Created!', `${count} action items added to Project #${targetContractId} To Do board.`);
    return count;
  };

  const addCalendarEvent = (payload: Omit<CalendarEventItem, 'id'>): string => {
    const id = `EVT-${Date.now().toString().slice(-4)}`;
    setCalendarEvents((prev) => [{ ...payload, id }, ...prev]);
    toast.success('Calendar Event Added', `${payload.title} scheduled for ${payload.date}.`);
    return id;
  };

  const updateCalendarEvent = (id: string, patch: Partial<CalendarEventItem>) => {
    setCalendarEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev))
    );
    toast.info('Event Updated', 'Calendar entry saved.');
  };

  const deleteCalendarEvent = (id: string) => {
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
    toast.info('Event Deleted', 'Removed event from calendar.');
  };

  const submitReview = (
    payload: Omit<ReviewItem, 'id' | 'createdAt' | 'reviewerName' | 'reviewerRole'>
  ): string => {
    const id = `REV-${Date.now().toString().slice(-4)}`;
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const computedOverall =
      Math.round(
        ((payload.overallRating +
          payload.communicationRating +
          payload.workQualityRating +
          payload.timelinessRating +
          payload.professionalismRating) /
          5) *
          10
      ) / 10;

    const newReview: ReviewItem = {
      ...payload,
      overallRating: computedOverall || payload.overallRating,
      id,
      reviewerName: currentUser.name,
      reviewerRole: currentUser.role,
      createdAt: today,
    };

    setReviewsList((prev) => [newReview, ...prev]);

    if (payload.targetRole === 'FREELANCER') {
      setFreelancers((prev) =>
        prev.map((f) => {
          if (f.name.toLowerCase() !== payload.recipientName.toLowerCase()) return f;
          const nextCount = f.reviewsCount + 1;
          const nextRating =
            Math.round(((f.rating * f.reviewsCount + newReview.overallRating) / nextCount) * 100) / 100;
          return { ...f, rating: nextRating, reviewsCount: nextCount };
        })
      );
    } else {
      setJobs((prev) =>
        prev.map((j) =>
          j.client.toLowerCase() === payload.recipientName.toLowerCase()
            ? {
                ...j,
                clientRating: Math.round(((j.clientRating + newReview.overallRating) / 2) * 100) / 100,
              }
            : j
        )
      );
    }

    setContracts((prev) =>
      prev.map((c) =>
        c.id === payload.contractId
          ? {
              ...c,
              clientReview: {
                rating: newReview.overallRating,
                comment: payload.feedback,
                submittedAt: today,
              },
            }
          : c
      )
    );

    toast.success('Review Submitted!', `Published ${newReview.overallRating}/5 review for ${payload.recipientName}.`);
    return id;
  };

  const deleteReview = (reviewId: string) => {
    setReviewsList((prev) => prev.filter((r) => r.id !== reviewId));
    toast.info('Review Removed', `Moderated and removed review ${reviewId}.`);
  };

  const updateDisputeStatus = (id: string, status: DisputeStatus, adminNotes?: string) => {
    setDisputesList((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status, adminNotes: adminNotes ?? d.adminNotes } : d
      )
    );
    toast.info('Dispute Updated', `${id} marked as ${status.replace(/_/g, ' ')}.`);
  };

  const resolveDispute = (
    id: string,
    payload: {
      decision: 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT';
      refundPercent: number;
      releasePercent: number;
      adminNotes: string;
    }
  ) => {
    const target = disputesList.find((d) => d.id === id);
    if (!target) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const nextStatus: DisputeStatus = payload.decision === 'REJECT' ? 'REJECTED' : 'RESOLVED';
    const summaryLabel =
      payload.decision === 'REJECT'
        ? 'Claim Rejected — Standard Contract Continues'
        : `Arbitration: ${payload.refundPercent}% Refund to Client / ${payload.releasePercent}% Release to Freelancer`;

    setDisputesList((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: nextStatus,
              decisionSummary: summaryLabel,
              refundPercent: payload.refundPercent,
              releasePercent: payload.releasePercent,
              adminNotes: payload.adminNotes,
              resolvedAt: today,
            }
          : d
      )
    );

    if (payload.decision !== 'REJECT') {
      const refundAmt = Math.round((target.amountDisputed * payload.refundPercent) / 100);
      const releaseAmt = Math.round((target.amountDisputed * payload.releasePercent) / 100);

      setContracts((prev) =>
        prev.map((c) =>
          c.id === target.contractId
            ? {
                ...c,
                status: 'ACTIVE',
                escrowLocked: Math.max(0, c.escrowLocked - (refundAmt + releaseAmt)),
              }
            : c
        )
      );

      const additions: TransactionItem[] = [];
      if (refundAmt > 0) {
        additions.push({
          id: `TXN-${Date.now().toString().slice(-4)}R`,
          date: today,
          description: `Dispute Arbitration Refund (${target.id})`,
          party: `${target.clientName} (Escrow Refund)`,
          amount: refundAmt,
          fee: 0,
          type: 'REFUND',
          status: 'REFUNDED',
          projectTitle: target.projectTitle,
          contractId: target.contractId,
        });
      }
      if (releaseAmt > 0) {
        additions.push({
          id: `TXN-${Date.now().toString().slice(-4)}P`,
          date: today,
          description: `Dispute Arbitration Release (${target.id})`,
          party: `${target.freelancerName} (Settlement)`,
          amount: releaseAmt,
          fee: Math.round(releaseAmt * 0.05),
          type: 'MILESTONE_RELEASE',
          status: 'RELEASED',
          projectTitle: target.projectTitle,
          contractId: target.contractId,
        });
      }
      if (additions.length) {
        setTransactions((prev) => [...additions, ...prev]);
      }
    }

    toast.success('Dispute Closed', `${id} finalized and ledger synchronized.`);
  };

  const updateUserSettings = (patch: Partial<UserPreferencesState>) => {
    setUserSettings((prev) => ({ ...prev, ...patch }));
    toast.success('Settings Saved', 'Your account preferences have been updated.');
  };

  const logoutAllDevices = () => {
    setActiveSessions((prev) => prev.filter((s) => s.current));
    toast.info('Sessions Revoked', 'Signed out all secondary browsers and mobile sessions.');
  };

  const deleteCurrentAccount = (reason: string) => {
    setUsersList((prev) => prev.filter((u) => u.id !== currentUser.id));
    clearSession();
    toast.error('Account Scheduled for Deletion', `Closed account session (${reason || 'User Request'}).`);
  };

  const createSupportTicket = (payload: {
    category: SupportTicketCategory;
    subject: string;
    description: string;
    attachments: string[];
  }): string => {
    const id = `TKT-${Math.floor(710 + Math.random() * 280)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowLabel =
      new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) +
      ` · ${nowTime}`;
    const newTicket: SupportTicket = {
      id,
      category: payload.category,
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      attachments: payload.attachments,
      status: 'OPEN',
      createdAt: nowLabel,
      messages: [
        {
          id: `TM-${Date.now()}`,
          sender: 'USER',
          senderName: currentUser.name,
          text: payload.description.trim(),
          time: nowTime,
        },
        {
          id: `TM-${Date.now() + 1}`,
          sender: 'SUPPORT',
          senderName: 'Aria · Automated Triage Desk',
          text: `Ticket ${id} logged under ${payload.category.replace(/_/g, ' ')}. A specialist will respond shortly.`,
          time: nowTime,
        },
      ],
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    toast.success('Support Ticket Created', `Reference ${id} created.`);
    return id;
  };

  const replyToSupportTicket = (ticketId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'IN_PROGRESS',
              messages: [
                ...t.messages,
                {
                  id: `TM-${Date.now()}`,
                  sender: 'USER',
                  senderName: currentUser.name,
                  text: clean,
                  time: nowTime,
                },
              ],
            }
          : t
      )
    );
    toast.info('Reply Sent', `Added message to ${ticketId}.`);
  };

  const resolveSupportTicket = (ticketId: string) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'RESOLVED' } : t))
    );
    toast.success('Ticket Resolved', `Marked ${ticketId} as RESOLVED.`);
  };

  const sendSupportChatMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSupportChatMessages((prev) => [
      ...prev,
      {
        id: `SC-${Date.now()}`,
        sender: 'USER',
        senderName: currentUser.name,
        text: clean,
        time: nowTime,
      },
    ]);
    setTimeout(() => {
      const lower = clean.toLowerCase();
      const autoReply = lower.includes('escrow') || lower.includes('payment')
        ? 'Milestone escrow stays protected inside the SkillBridge Vault until deliverables are approved. You can inspect receipts under Payments -> Invoices or open /support/new if a payout is delayed.'
        : lower.includes('scam') || lower.includes('report')
        ? 'Please do not accept Telegram/WhatsApp external wire requests. You can analyze any suspicious project on /ai-security/project-analysis or escalate it on /report.'
        : 'Thanks for reaching out! I have logged your note and our specialist desk can assist further if you need a formal ticket on /support/new.';
      setSupportChatMessages((prev) => [
        ...prev,
        {
          id: `SC-${Date.now() + 1}`,
          sender: 'AGENT',
          senderName: 'Aria · SkillBridge Concierge',
          text: autoReply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 500);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        switchRole,
        login,
        register,
        markEmailVerified,
        updateCurrentUserEmail,
        resetUserPassword,
        logout,
        jobs,
        postJob,
        updateJob,
        toggleJobStatus,
        deleteJob,
        proposals,
        submitProposal,
        editProposal,
        markProposalViewed,
        updateProposalStatus,
        contracts,
        inviteFreelancer,
        createCustomContract,
        completeContract,
        updateContractStatus,
        freelancers,
        freelancerProfile,
        updateFreelancerProfile,
        clientProfile,
        updateClientProfile,
        tasks,
        moveTask,
        addTask,
        updateTask,
        addTaskComment,
        addTaskAttachment,
        deleteTask,
        milestones,
        addMilestone,
        updateMilestoneItem,
        fundMilestone,
        startMilestone,
        submitDeliverable,
        submitMilestoneWork,
        requestMilestoneRevision,
        resubmitMilestoneWork,
        addMilestoneComment,
        approveMilestone,
        workspaceFiles,
        uploadWorkspaceFile,
        deleteWorkspaceFile,
        workspaceActivities,
        logWorkspaceActivity,
        transactions,
        paymentMethods,
        addPaymentMethod,
        updatePaymentMethod,
        removePaymentMethod,
        setDefaultPaymentMethod,
        processMilestonePayment,
        requestWithdrawal,
        depositEscrow,
        usersList,
        toggleUserStatus,
        updateManagedUser,
        setManagedUserStatus,
        deleteManagedUser,
        verifyUserAccount,
        moderateJob,
        approveWithdrawal,
        rejectWithdrawal,
        refundRequests,
        processRefundRequest,
        flaggedAccounts,
        suspendAccount,
        dismissFlag,
        pendingVerifications,
        approveVerification,
        rejectVerification,
        securityReports,
        submitSecurityReport,
        updateSecurityReportStatus,
        chatThreads,
        activeThreadId,
        setActiveThreadId,
        markThreadRead,
        messages,
        sendMessage,
        toggleMessageReaction,
        deleteMessage,
        meetings,
        scheduleMeeting,
        updateMeetingStatus,
        generateMeetingSummary,
        createTasksFromMeetingSummary,
        calendarEvents,
        addCalendarEvent,
        updateCalendarEvent,
        deleteCalendarEvent,
        reviewsList,
        submitReview,
        deleteReview,
        disputesList,
        updateDisputeStatus,
        resolveDispute,
        userSettings,
        updateUserSettings,
        activeSessions,
        logoutAllDevices,
        deleteCurrentAccount,
        supportTickets,
        createSupportTicket,
        replyToSupportTicket,
        resolveSupportTicket,
        supportChatMessages,
        sendSupportChatMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
