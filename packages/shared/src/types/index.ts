// ==========================================
// SkillBridge Shared Types
// ==========================================

export type UserRole = 'CLIENT' | 'FREELANCER' | 'ADMIN';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'NOT_LOOKING';

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'hi' | 'de';

export type ProjectStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type ProposalStatus = 'SUBMITTED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export type ContractStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'TERMINATED';

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED' | 'DISPUTED';

export type MilestoneLifecycleStatus =
  | 'PENDING'
  | 'FUNDED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'UNDER_REVIEW'
  | 'REVISION_REQUESTED'
  | 'RESUBMITTED'
  | 'APPROVED'
  | 'PAYMENT_RELEASED'
  | 'COMPLETED'
  | 'UPCOMING';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ReportType =
  | 'SCAM_PROJECT'
  | 'OFF_PLATFORM_PAYMENT'
  | 'FAKE_PROFILE'
  | 'IMPERSONATION'
  | 'HARASSMENT'
  | 'PLAGIARISM'
  | 'OTHER';

export type ReportStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'ACTION_TAKEN' | 'DISMISSED';

export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';

export type NotificationCategory =
  | 'PROJECTS'
  | 'PROPOSALS'
  | 'MESSAGES'
  | 'PAYMENTS'
  | 'MEETINGS'
  | 'SYSTEM';

export type CalendarEventCategory =
  | 'PROJECT_DEADLINE'
  | 'MILESTONE_DEADLINE'
  | 'MEETING'
  | 'TASK_DEADLINE'
  | 'PAYMENT_DATE';

export type SupportTicketCategory =
  | 'ACCOUNT'
  | 'ACCOUNT_ACCESS'
  | 'PAYMENTS_ESCROW'
  | 'PROJECTS'
  | 'AI_TOOLS'
  | 'DISPUTES_SAFETY'
  | 'AI_FEATURES'
  | 'SECURITY'
  | 'TECHNICAL'
  | 'TECHNICAL_BUG'
  | 'GENERAL';

export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export type MeetingStatus = 'LIVE' | 'UPCOMING' | 'ENDED' | 'CANCELLED';

export type PaymentMethodType = 'CARD' | 'BANK' | 'UPI';

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface FreelancerProfile {
  id: number;
  userId: number;
  professionalTitle: string;
  description: string;
  hourlyRate: number;
  experienceYears: number;
  availability: AvailabilityStatus;
  location?: string;
  skills: string[];
  resumeUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  completedProjectsCount: number;
  ratingAverage: number;
}

export interface ClientProfile {
  id: number;
  userId: number;
  companyName: string;
  companyDescription?: string;
  industry?: string;
  website?: string;
  companySize?: string;
  logoUrl?: string;
  totalSpent: number;
}

export interface ProjectSummary {
  id: number;
  clientId: number;
  clientName: string;
  title: string;
  description: string;
  category: string;
  requiredSkills: string[];
  budgetMin: number;
  budgetMax: number;
  duration: string;
  status: ProjectStatus;
  proposalsCount: number;
  aiMatchScore?: number;
  createdAt: string;
  deadline?: string;
}

export interface ProposalSummary {
  id: number;
  projectId: number;
  freelancerId: number;
  freelancerName: string;
  freelancerAvatar?: string;
  coverLetter: string;
  proposedBudget: number;
  estimatedDuration: string;
  status: ProposalStatus;
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
