export type ProjectHealthStatus = 'GREEN' | 'YELLOW' | 'RED';

export type ProjectContractModel = 'FIXED_PRICE' | 'HOURLY';

export type FeatureStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'UNDER_REVIEW'
  | 'REVISION_REQUESTED'
  | 'RESUBMITTED'
  | 'APPROVED';

export type MonitoringTaskStatus =
  | 'BACKLOG'
  | 'TODO'
  | 'IN_PROGRESS'
  | 'BLOCKED'
  | 'IN_REVIEW'
  | 'REVISION'
  | 'COMPLETED'
  | 'CANCELLED';

export type MonitoringMilestoneStatus =
  | 'PENDING'
  | 'FUNDED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REVISION_REQUESTED'
  | 'APPROVED'
  | 'PAID'
  | 'COMPLETED';

export type TestType =
  | 'FUNCTIONAL'
  | 'UI'
  | 'PERFORMANCE'
  | 'SECURITY'
  | 'COMPATIBILITY'
  | 'INTEGRATION'
  | 'REGRESSION'
  | 'UAT';

export type TestCaseStatus = 'NOT_EXECUTED' | 'PASSED' | 'FAILED' | 'BLOCKED' | 'RETEST_REQUIRED';

export type BugSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type BugStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'FIXED' | 'TESTING' | 'CLOSED' | 'REOPENED';

export type RiskCategory =
  | 'SCHEDULE'
  | 'BUDGET'
  | 'TECHNICAL'
  | 'QUALITY'
  | 'COMMUNICATION'
  | 'RESOURCE'
  | 'SECURITY'
  | 'SCOPE';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type RiskStatus = 'OPEN' | 'MONITORING' | 'MITIGATED' | 'RESOLVED';
export type IssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ESCALATED';

export type ChangeRequestCategory =
  | 'ADDITIONAL_FEATURE'
  | 'FEATURE_MODIFICATION'
  | 'FEATURE_REMOVAL'
  | 'BUDGET_CHANGE'
  | 'DEADLINE_EXTENSION'
  | 'SCOPE_MODIFICATION'
  | 'ADDITIONAL_DELIVERABLE'
  | 'TECHNICAL_CHANGE';

export type ChangeRequestStatus = 'PENDING_REVIEW' | 'CLIENT_APPROVED' | 'FREELANCER_APPROVED' | 'APPROVED' | 'REJECTED';

export interface ProjectBaselineRecord {
  id: string;
  projectId: number;
  establishedAt: string;
  contractModel: ProjectContractModel;
  currency: 'INR' | 'USD';
  originalDescription: string;
  agreedScope: string;
  originalFeatures: string[];
  originalTaskCount: number;
  originalContractAmount: number;
  originalMilestones: Array<{ title: string; amount: number; deadline: string }>;
  startDate: string;
  originalDeadline: string;
  revisedDeadline: string;
  revisedContractAmount: number;
  agreedDeliverables: string[];
  qualityRequirements: string;
  testingRequirements: string;
  paymentTerms: string;
  contractTerms: string;
  assignedTeam: Array<{ name: string; role: string }>;
}

export interface ChangeRequestRecord {
  id: string;
  projectId: number;
  title: string;
  category: ChangeRequestCategory;
  description: string;
  reason: string;
  originalRequirement: string;
  proposedChange: string;
  addedFeatures: string[];
  removedFeatures: string[];
  additionalCost: number;
  additionalDays: number;
  milestoneImpact: string;
  attachments: string[];
  requestedBy: 'CLIENT' | 'FREELANCER';
  requestedByName: string;
  clientApproved: boolean;
  freelancerApproved: boolean;
  clientApprovedAt?: string;
  freelancerApprovedAt?: string;
  status: ChangeRequestStatus;
  createdAt: string;
}

export interface MonitoringFeature {
  id: string;
  projectId: number;
  title: string;
  description: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assignedTo: string;
  startDate: string;
  deadline: string;
  expectedCompletion: string;
  actualCompletion?: string;
  progressPercent: number;
  status: FeatureStatus;
  relatedTaskIds: string[];
  dependencies: string[];
  attachments: string[];
  commentsCount: number;
  testingStatus: 'PENDING' | 'IN_TESTING' | 'PASSED' | 'FAILED';
  approvedByClient: boolean;
  revisionNotes?: string;
}

export interface MonitoringTask {
  id: string;
  projectId: number;
  featureId?: string;
  title: string;
  description: string;
  assignedPerson: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assignedDate: string;
  expectedStartDate: string;
  expectedEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  expectedDurationDays: number;
  actualDurationDays: number;
  estimatedHours: number;
  actualHours: number;
  progressPercent: number;
  status: MonitoringTaskStatus;
  dependencyTaskIds: string[];
  subtasks: Array<{ id: string; title: string; done: boolean }>;
  attachments: string[];
  commentsCount: number;
  recurring?: 'NONE' | 'DAILY' | 'WEEKLY';
  createdAt: string;
  updatedAt: string;
}

export interface TimeLogEntry {
  id: string;
  projectId: number;
  taskId: string;
  taskTitle: string;
  freelancerName: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  description: string;
  billable: boolean;
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
}

export interface BudgetCategoryItem {
  id: string;
  category: string;
  phase: string;
  plannedCost: number;
  actualCost: number;
}

export interface ProjectExpenseItem {
  id: string;
  projectId: number;
  title: string;
  category: string;
  amount: number;
  requestedBy: string;
  approved: boolean;
  date: string;
}

export interface TestCaseRecord {
  id: string;
  projectId: number;
  testCaseCode: string;
  title: string;
  testType: TestType;
  description: string;
  preconditions: string;
  steps: string;
  expectedResult: string;
  actualResult: string;
  status: TestCaseStatus;
  tester: string;
  relatedFeature: string;
  executedAt: string;
}

export interface BugReportRecord {
  id: string;
  projectId: number;
  title: string;
  description: string;
  severity: BugSeverity;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  screenshotName?: string;
  relatedFeature: string;
  assignedPerson: string;
  reportedBy: string;
  reportedDate: string;
  resolutionDeadline: string;
  resolutionNotes?: string;
  status: BugStatus;
}

export interface RiskRegisterItem {
  id: string;
  projectId: number;
  title: string;
  description: string;
  category: RiskCategory;
  probability: RiskLevel;
  impact: RiskLevel;
  riskScore: number;
  responsiblePerson: string;
  mitigationPlan: string;
  status: RiskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectIssueItem {
  id: string;
  projectId: number;
  title: string;
  description: string;
  reportedBy: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assignedPerson: string;
  resolutionDeadline: string;
  resolutionNotes?: string;
  status: IssueStatus;
  attachments: string[];
}

export interface ResourceAllocationItem {
  id: string;
  projectId: number;
  name: string;
  role: string;
  availabilityPercent: number;
  weeklyCapacityHours: number;
  loggedHours: number;
  assignedTasksCount: number;
  completedTasksCount: number;
  pendingTasksCount: number;
}

export interface DeliverableVersionRecord {
  id: string;
  projectId: number;
  moduleName: string;
  category: 'SOURCE_CODE' | 'DESIGN' | 'DOCUMENTATION' | 'BUILD' | 'TEST_REPORT' | 'VIDEO' | 'OTHER';
  version: string;
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  changeDescription: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REVISION_REQUESTED';
  approvedTimestamp?: string;
  previewUrl?: string;
}

export interface MeetingActionDraft {
  id: string;
  projectId: number;
  meetingTitle: string;
  meetingDate: string;
  summary: string;
  decisions: string[];
  unresolvedQuestions: string[];
  actionItems: Array<{
    id: string;
    title: string;
    assignee: string;
    deadline: string;
    convertedToTask: boolean;
  }>;
}

export interface MonitoringActivityEntry {
  id: string;
  projectId: number;
  kind: 'MESSAGE' | 'MEETING' | 'FILE' | 'TASK' | 'MILESTONE' | 'FEATURE' | 'REVISION' | 'PAYMENT' | 'BASELINE' | 'QUALITY';
  actor: string;
  actorRole: 'CLIENT' | 'FREELANCER' | 'ADMIN' | 'AI';
  summary: string;
  timestamp: string;
}

export interface MonitoringAlertConfig {
  alert50Percent: boolean;
  alert75Percent: boolean;
  alert90Percent: boolean;
  deadlineWarningDays: number;
}

export interface EvmMetrics {
  pv: number;
  ev: number;
  ac: number;
  sv: number;
  cv: number;
  spi: number;
  cpi: number;
  scheduleInterpretation: string;
  costInterpretation: string;
}

export interface ProjectHealthEvaluation {
  status: ProjectHealthStatus;
  label: 'Healthy' | 'At Risk' | 'Critical';
  score: number;
  reasons: string[];
}
