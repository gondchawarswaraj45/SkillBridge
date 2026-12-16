import type {
  UserRole,
  AccountStatus,
  AvailabilityStatus,
  ProposalStatus,
  TaskStatus,
  TaskPriority,
  MilestoneLifecycleStatus,
  ReportType,
  ReportStatus,
  DisputeStatus,
  NotificationCategory,
  CalendarEventCategory,
  SupportedLanguage,
  MeetingStatus,
  PaymentMethodType,
  SupportTicketStatus,
} from '@skillbridge/shared';

export type MobileRole = UserRole;

export type MilestoneLifecycle = Extract<
  MilestoneLifecycleStatus,
  'PENDING' | 'FUNDED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'REVISION_REQUESTED' | 'RESUBMITTED' | 'COMPLETED'
>;

export type TaskColumnKey = TaskStatus;

export interface MobileUser {
  id: string;
  name: string;
  email: string;
  role: MobileRole;
  balance: number;
  escrowLocked: number;
  verified: boolean;
  onboardingCompleted: boolean;
}

export interface MobileJob {
  id: number;
  title: string;
  client: string;
  clientRating: number;
  clientSpent: string;
  budget: string;
  type: string;
  duration: string;
  experience: string;
  matchScore: number;
  postedTime: string;
  proposalsCount: number;
  status: 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  category: string;
  description: string;
  objectives?: string;
  requirements?: string;
  deadline?: string;
  skills: string[];
}

export interface MobileProposal {
  id: string;
  jobId: number;
  jobTitle: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  coverLetter: string;
  proposedBudget: number;
  duration: string;
  status: ProposalStatus;
  submittedAt: string;
  clientViewed: boolean;
  clientResponse?: string;
  milestonesPlan: { title: string; amount: number; duration: string }[];
}

export interface MobileFreelancerProfileItem {
  id: number;
  name: string;
  title: string;
  rate: number;
  rateLabel: string;
  earned: string;
  rating: number;
  reviewsCount: number;
  matchScore: number;
  location: string;
  availability: AvailabilityStatus;
  experienceYears: number;
  bio: string;
  skills: string[];
  verified: boolean;
  portfolio: { id: string; title: string; summary: string; url: string }[];
}

export interface MobileContract {
  id: number;
  title: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  freelancerRole: string;
  milestoneCurrent: string;
  amount: number;
  escrowLocked: number;
  progress: number;
  status: 'ACTIVE' | 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  startedAt: string;
  dueDate: string;
  scopeSummary: string;
  paymentTerms: string;
  clientReview?: { rating: number; comment: string; submittedAt: string };
}

export interface MobileMilestone {
  id: string;
  contractId: number;
  num: number;
  title: string;
  amount: number;
  status: MilestoneLifecycle;
  date: string;
  description: string;
  requirements: string[];
  deliverableNotes?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  deliverableFiles?: string[];
  revisionNotes?: string;
  revisionDeadline?: string;
  submittedAt?: string;
  comments: { id: string; author: string; role: string; text: string; time: string }[];
}

export interface MobileTask {
  id: string;
  contractId: number;
  column: TaskColumnKey;
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  milestone: string;
  comments: { id: string; author: string; text: string; time: string }[];
}

export interface MobileWorkspaceFile {
  id: string;
  contractId: number;
  name: string;
  size: string;
  category: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface MobileActivity {
  id: string;
  contractId: number;
  type: 'PROJECT' | 'MILESTONE' | 'TASK' | 'FILE' | 'DELIVERABLE' | 'PAYMENT';
  title: string;
  description: string;
  actor: string;
  role: string;
  timestamp: string;
}

export interface MobileAiRun {
  id: string;
  tool: string;
  prompt: string;
  output: string;
  timestamp: string;
}

export interface MobileChatThread {
  id: string;
  participantName: string;
  company: string;
  roleLabel: string;
  status: 'online' | 'busy' | 'offline';
  contractId: number;
  lastTime: string;
  unreadCount: number;
}

export interface MobileChatMessage {
  id: string;
  threadId: string;
  senderName: string;
  content: string;
  attachmentName?: string;
  attachmentType?: 'FILE' | 'IMAGE' | 'DOCUMENT' | 'VOICE';
  reactions: string[];
  replyTo?: { senderName: string; content: string };
  timestamp: string;
  isMe: boolean;
}

export interface MobileMeeting {
  id: string;
  title: string;
  roomCode: string;
  participantName: string;
  contractId: number;
  scheduledFor: string;
  duration: string;
  status: MeetingStatus;
  aiSummary?: {
    summary: string;
    decisions: string[];
    actionItems: { id: string; title: string; assignee: string; deadline: string }[];
    tasksCreated: boolean;
  };
}

export type MobileTransactionStatus =
  | 'RELEASED'
  | 'LOCKED'
  | 'COMPLETED'
  | 'PENDING'
  | 'FAILED'
  | 'REFUNDED';

export interface MobileTransaction {
  id: string;
  title: string;
  projectTitle: string;
  contractId?: number;
  milestoneNum?: number;
  milestoneTitle?: string;
  type: 'ESCROW_FUND' | 'MILESTONE_RELEASE' | 'WITHDRAWAL' | 'FEE' | 'REFUND';
  amount: number;
  fee: number;
  netAmount: number;
  status: MobileTransactionStatus;
  date: string;
  party: string;
  paymentMethod: string;
  invoiceNumber: string;
  notes?: string;
}

export interface MobilePaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  last4: string;
  sublabel: string;
  isDefault: boolean;
  verified: boolean;
}

export type MobileReportType = ReportType;
export type MobileReportStatus = ReportStatus;

export interface MobileSecurityReport {
  id: string;
  reportType: MobileReportType;
  targetType: 'PROJECT' | 'USER' | 'MESSAGE' | 'OTHER';
  targetName: string;
  reporterName: string;
  reporterRole: MobileRole;
  description: string;
  evidenceFiles: string[];
  aiRiskScore: number;
  aiSeverity: 'LOW' | 'MEDIUM' | 'HIGH';
  status: MobileReportStatus;
  resolutionNotes?: string;
  submittedAt: string;
}

export interface MobileFlaggedAccount {
  id: string;
  user: string;
  role: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  aiConfidence: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DISMISSED';
  date: string;
}

export interface MobileScamAnalysis {
  riskScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  suspiciousWording: string[];
  paymentFlags: string[];
  redFlags: string[];
  recommendations: string[];
}

export type MobileNotificationCategory = NotificationCategory;

export interface MobileNotificationItem {
  id: string;
  category: MobileNotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

export interface MobileNotificationPreferences {
  emailNotifications: boolean;
  inAppNotifications: boolean;
  projectUpdates: boolean;
  paymentUpdates: boolean;
  messageAlerts: boolean;
  meetingReminders: boolean;
  marketingNotifications: boolean;
}

export type MobileCalendarEventCategory = CalendarEventCategory;

export interface MobileCalendarEvent {
  id: string;
  title: string;
  category: MobileCalendarEventCategory;
  date: string;
  time: string;
  contractId?: number;
  projectTitle: string;
  description: string;
}

export interface MobileReviewItem {
  id: string;
  contractId: number;
  projectTitle: string;
  targetRole: 'FREELANCER' | 'CLIENT';
  recipientName: string;
  reviewerName: string;
  overallRating: number;
  communicationRating: number;
  workQualityRating: number;
  timelinessRating: number;
  professionalismRating: number;
  feedback: string;
  createdAt: string;
}

export interface MobileManagedUser {
  id: string;
  name: string;
  email: string;
  role: 'FREELANCER' | 'CLIENT';
  status: AccountStatus;
  verified: boolean;
  location: string;
  joinedAt: string;
  totalVolume: string;
  suspensionReason?: string;
}

export interface MobileRefundRequest {
  id: string;
  transactionId: string;
  projectTitle: string;
  clientName: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
}

export interface MobileAuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export type MobileDisputeStatus = DisputeStatus;

export interface MobileDisputeRecord {
  id: string;
  contractId: number;
  projectTitle: string;
  clientName: string;
  freelancerName: string;
  amountDisputed: number;
  reason: string;
  clientStatement: string;
  freelancerStatement: string;
  status: MobileDisputeStatus;
  decisionSummary?: string;
}

export interface MobileCategoryItem {
  id: string;
  name: string;
  active: boolean;
  projectsCount: number;
}

export interface MobileSkillItem {
  id: string;
  name: string;
  category: string;
  usageCount: number;
}

export interface MobileAiConfig {
  enableMatching: boolean;
  enableScamDetection: boolean;
  enableResumeAnalyzer: boolean;
  enableProposalAssistant: boolean;
  enableMeetingSummaries: boolean;
  modelTier: 'gemini-2.5-flash' | 'gemini-2.5-pro';
  dailyLimit: number;
}

export interface MobilePlatformSettings {
  platformName: string;
  freelancerFeePercent: number;
  clientFeePercent: number;
  allowRegistration: boolean;
  maintenanceMode: boolean;
}

export interface MobileUserSettings {
  phone: string;
  location: string;
  twoFactorEnabled: boolean;
  publicProfile: boolean;
  searchIndexing: boolean;
  onlineStatus: boolean;
  language: SupportedLanguage;
  githubConnected: boolean;
  linkedinConnected: boolean;
  googleCalendarConnected: boolean;
}

export interface MobileSupportTicket {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: SupportTicketStatus;
  createdAt: string;
  messages: Array<{ id: string; senderName: string; text: string; time: string }>;
}

export interface MobileSupportChatMsg {
  id: string;
  senderName: string;
  text: string;
  isMe: boolean;
  time: string;
}

export interface MobileFreelancerSelfProfile {
  fullName: string;
  title: string;
  bio: string;
  hourlyRate: number;
  experienceYears: number;
  location: string;
  availability: AvailabilityStatus;
  skills: string[];
  resumeFileName: string;
  githubUrl: string;
  portfolio: { id: string; title: string; summary: string; url: string }[];
}

export interface MobileClientSelfProfile {
  contactName: string;
  companyName: string;
  industry: string;
  companySize: string;
  website: string;
  location: string;
  description: string;
}
