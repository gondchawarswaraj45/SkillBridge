import type {
  UserRole,
  AccountStatus,
  AvailabilityStatus,
  ProposalStatus,
  TaskPriority,
  MilestoneLifecycleStatus,
  ReportType,
  ReportStatus,
  DisputeStatus,
  SupportTicketCategory,
  CalendarEventCategory,
} from '@skillbridge/shared';

export type {
  UserRole,
  AccountStatus,
  AvailabilityStatus,
  ProposalStatus,
  TaskPriority,
  MilestoneLifecycleStatus,
  ReportType,
  ReportStatus,
  DisputeStatus,
  SupportTicketCategory,
};
export type CalendarEventType = CalendarEventCategory;
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  balance: number;
  escrowLocked: number;
  avatar?: string;
  verified: boolean;
}

export interface Job {
  id: number;
  title: string;
  client: string;
  clientCountry: string;
  clientSpent: string;
  clientRating: number;
  budget: string;
  type: string;
  duration: string;
  experience: string;
  matchScore: number;
  postedTime: string;
  proposals: string;
  proposalsCount?: number;
  status: 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED' | 'CLOSED';
  description: string;
  objectives?: string;
  requirements?: string;
  expectedOutcomes?: string;
  startDate?: string;
  deadline?: string;
  attachments?: { name: string; size: string }[];
  skills: string[];
  category: string;
}

export interface ProposalRecord {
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
  updatedAt?: string;
  relevantExperience?: string;
  attachments?: { name: string; size: string }[];
  milestonesPlan?: { title: string; amount: number; duration: string }[];
  clientViewed?: boolean;
  clientResponse?: string;
}

export interface ContractRecord {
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
  dueDate: string;
  startedAt: string;
  scopeSummary?: string;
  paymentTerms?: string;
  completedAt?: string;
  clientReview?: { rating: number; comment: string; submittedAt: string };
}

export interface FreelancerDirectoryItem {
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
  portfolio: { title: string; summary: string; url: string }[];
  verified: boolean;
}

export interface PortfolioItemRecord {
  id: string;
  title: string;
  description: string;
  url: string;
  category?: string;
  technologies?: string[];
  screenshotName?: string;
  githubUrl?: string;
  liveUrl?: string;
  startDate?: string;
  endDate?: string;
  contribution?: string;
  status?: 'DRAFT' | 'PUBLISHED';
}

export interface FreelancerProfileData {
  fullName: string;
  email: string;
  professionalTitle: string;
  description: string;
  hourlyRate: number;
  experienceYears: number;
  availability: AvailabilityStatus;
  location: string;
  skills: string[];
  resumeFileName: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolio: PortfolioItemRecord[];
  experienceHistory?: { id: string; company: string; title: string; startDate: string; endDate: string }[];
  educationHistory?: { id: string; university: string; degree: string; certification: string }[];
}

export interface ClientProfileData {
  contactName: string;
  email: string;
  companyName: string;
  companyDescription: string;
  industry: string;
  website: string;
  companySize: string;
  location: string;
}

export interface TaskCommentItem {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
}

export interface TaskAttachmentItem {
  id: string;
  name: string;
  size: string;
}

export interface TaskActivityItem {
  id: string;
  action: string;
  actor: string;
  time: string;
}

export interface TaskItem {
  id: string;
  contractId?: number;
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  milestone: string;
  commentsCount: number;
  filesCount: number;
  comments?: TaskCommentItem[];
  attachments?: TaskAttachmentItem[];
  activity?: TaskActivityItem[];
}

export interface MilestoneSubmissionRecord {
  id: string;
  submittedAt: string;
  notes: string;
  url?: string;
  githubUrl?: string;
  files: string[];
  clientFeedback?: string;
  status: string;
}

export interface Milestone {
  id?: string;
  contractId?: number;
  num: number;
  title: string;
  amount: number;
  status: MilestoneLifecycleStatus;
  date: string;
  description?: string;
  requirements?: string[];
  deliverableNotes?: string;
  deliverableUrl?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  deliverableFiles?: string[];
  revisionNotes?: string;
  revisionDeadline?: string;
  submittedAt?: string;
  submissionsHistory?: MilestoneSubmissionRecord[];
  comments?: { id: string; author: string; role: string; text: string; time: string }[];
}

export interface WorkspaceActivity {
  id: string;
  contractId: number;
  type: 'PROJECT' | 'MILESTONE' | 'TASK' | 'FILE' | 'DELIVERABLE' | 'PAYMENT';
  title: string;
  description: string;
  actor: string;
  role: string;
  timestamp: string;
}

export interface WorkspaceFile {
  id: string;
  contractId: number;
  name: string;
  size: string;
  category: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface ChatThread {
  id: string;
  participantId?: string;
  participantName: string;
  company: string;
  roleLabel: string;
  status: 'online' | 'busy' | 'offline';
  contractRef: string;
  contractId?: number;
  lastTime: string;
  unreadCount?: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  content: string;
  attachmentName?: string;
  attachmentType?: 'FILE' | 'IMAGE' | 'DOCUMENT' | 'VOICE';
  attachmentSize?: string;
  reactions?: string[];
  replyTo?: { id: string; senderName: string; content: string };
  readReceipt?: boolean;
  timestamp: string;
  isMe: boolean;
}

export interface MeetingActionItem {
  id: string;
  title: string;
  assignee: string;
  deadline: string;
  priority: 'HIGH' | 'MEDIUM';
}

export interface MeetingAiSummary {
  generatedAt: string;
  summary: string;
  discussionPoints: string[];
  decisions: string[];
  actionItems: MeetingActionItem[];
  tasksCreated?: boolean;
}

export interface MeetingItem {
  id: string;
  title: string;
  roomCode: string;
  participantName: string;
  participantRole: string;
  contractId?: number;
  projectName?: string;
  date?: string;
  startTime?: string;
  duration?: string;
  description?: string;
  requestType?: 'SCHEDULED' | 'REQUEST';
  scheduledFor: string;
  status: 'LIVE' | 'UPCOMING' | 'ENDED' | 'CANCELLED';
  aiSummary?: MeetingAiSummary;
}

export interface TransactionItem {
  id: string;
  date: string;
  description: string;
  party: string;
  amount: number;
  fee: number;
  type: 'ESCROW_DEPOSIT' | 'MILESTONE_RELEASE' | 'WITHDRAWAL' | 'PLATFORM_FEE' | 'REFUND';
  status: 'RELEASED' | 'LOCKED' | 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED';
  projectTitle?: string;
  contractId?: number;
  milestoneNum?: number;
  milestoneTitle?: string;
  paymentMethod?: string;
  invoiceNumber?: string;
}

export interface PaymentMethodItem {
  id: string;
  kind: 'BANK_ACCOUNT' | 'CARD' | 'UPI' | 'PAYPAL';
  label: string;
  holderName: string;
  maskedIdentifier: string;
  isDefault: boolean;
  verified: boolean;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: AccountStatus;
  verified: boolean;
  location: string;
  joinedAt: string;
  totalVolume: string;
  suspensionReason?: string;
  suspensionUntil?: string;
}

export interface RefundRequestItem {
  id: string;
  transactionId: string;
  projectTitle: string;
  clientName: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  resolutionNote?: string;
}

export interface FlaggedAccount {
  id: string;
  user: string;
  role: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  aiConfidence: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DISMISSED';
  date: string;
}

export interface PendingVerification {
  id: number;
  name: string;
  role: string;
  specialty: string;
  idStatus: string;
  date: string;
}

export interface DisputeRecord {
  id: string;
  contractId: number;
  projectTitle: string;
  clientName: string;
  freelancerName: string;
  amountDisputed: number;
  reason: string;
  clientStatement: string;
  freelancerStatement: string;
  evidenceFiles: string[];
  messageExcerpts: string[];
  status: DisputeStatus;
  decisionSummary?: string;
  refundPercent?: number;
  releasePercent?: number;
  adminNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface UserPreferencesState {
  phone: string;
  location: string;
  twoFactorEnabled: boolean;
  publicProfile: boolean;
  profileVisibility: 'PUBLIC' | 'MARKETPLACE_ONLY' | 'PRIVATE';
  searchEngineIndexing: boolean;
  onlineStatusVisible: boolean;
  compactSidebar: boolean;
  deactivated: boolean;
  integrations: {
    githubConnected: boolean;
    githubHandle: string;
    linkedinConnected: boolean;
    googleCalendarConnected: boolean;
    slackConnected: boolean;
  };
}

export interface ActiveSessionItem {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface SupportTicket {
  id: string;
  category: SupportTicketCategory;
  subject: string;
  description: string;
  attachments: string[];
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  messages: Array<{
    id: string;
    sender: 'USER' | 'SUPPORT';
    senderName: string;
    text: string;
    time: string;
  }>;
}

export interface SupportChatMessage {
  id: string;
  sender: 'USER' | 'AGENT';
  senderName: string;
  text: string;
  time: string;
}

export interface SecurityReport {
  id: string;
  reportType: ReportType;
  targetType: 'PROJECT' | 'USER' | 'MESSAGE' | 'OTHER';
  targetId?: string;
  targetName: string;
  reporterId: string;
  reporterName: string;
  reporterRole: UserRole;
  description: string;
  evidenceFiles: string[];
  aiRiskScore: number;
  aiSeverity: 'LOW' | 'MEDIUM' | 'HIGH';
  status: ReportStatus;
  resolutionNotes?: string;
  submittedAt: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  category: CalendarEventType;
  date: string;
  time: string;
  contractId?: number;
  projectTitle: string;
  description: string;
  locationOrLink?: string;
  amountLabel?: string;
}

export interface ReviewItem {
  id: string;
  contractId: number;
  projectTitle: string;
  targetRole: 'FREELANCER' | 'CLIENT';
  recipientName: string;
  reviewerName: string;
  reviewerRole: UserRole;
  overallRating: number;
  communicationRating: number;
  workQualityRating: number;
  timelinessRating: number;
  professionalismRating: number;
  feedback: string;
  createdAt: string;
}

export interface RegistrationMetadata {
  companyName?: string;
  website?: string;
  industry?: string;
  companySize?: string;
  professionalTitle?: string;
  skills?: string[];
  experienceYears?: number;
  availability?: AvailabilityStatus;
}

