export type FullProjectStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'PROPOSALS_RECEIVED'
  | 'FREELANCER_SELECTED'
  | 'CONTRACT_CREATED'
  | 'IN_PROGRESS'
  | 'MILESTONES_COMPLETED'
  | 'UNDER_REVIEW'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'ON_HOLD'
  | 'DISPUTED'
  | 'REJECTED';

export type FullProposalStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'EXPIRED';

export type FullMilestoneStatus =
  | 'PENDING'
  | 'FUNDED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REVISION_REQUESTED'
  | 'RESUBMITTED'
  | 'APPROVED'
  | 'PAYMENT_RELEASED'
  | 'COMPLETED';

const PROJECT_TRANSITIONS: Record<FullProjectStatus, FullProjectStatus[]> = {
  DRAFT: ['OPEN', 'CANCELLED'],
  OPEN: ['PROPOSALS_RECEIVED', 'ON_HOLD', 'CANCELLED', 'REJECTED'],
  PROPOSALS_RECEIVED: ['FREELANCER_SELECTED', 'ON_HOLD', 'CANCELLED'],
  FREELANCER_SELECTED: ['CONTRACT_CREATED', 'OPEN', 'CANCELLED'],
  CONTRACT_CREATED: ['IN_PROGRESS', 'ON_HOLD', 'DISPUTED', 'CANCELLED'],
  IN_PROGRESS: ['MILESTONES_COMPLETED', 'ON_HOLD', 'DISPUTED', 'CANCELLED'],
  MILESTONES_COMPLETED: ['UNDER_REVIEW', 'DISPUTED'],
  UNDER_REVIEW: ['COMPLETED', 'IN_PROGRESS', 'DISPUTED'],
  COMPLETED: [],
  CANCELLED: [],
  ON_HOLD: ['OPEN', 'IN_PROGRESS', 'CANCELLED'],
  DISPUTED: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  REJECTED: ['DRAFT'],
};

const PROPOSAL_TRANSITIONS: Record<FullProposalStatus, FullProposalStatus[]> = {
  DRAFT: ['SUBMITTED', 'WITHDRAWN'],
  SUBMITTED: ['UNDER_REVIEW', 'SHORTLISTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED'],
  UNDER_REVIEW: ['SHORTLISTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'],
  SHORTLISTED: ['ACCEPTED', 'REJECTED', 'WITHDRAWN'],
  ACCEPTED: [],
  REJECTED: [],
  WITHDRAWN: [],
  EXPIRED: [],
};

const MILESTONE_TRANSITIONS: Record<FullMilestoneStatus, FullMilestoneStatus[]> = {
  PENDING: ['FUNDED'],
  FUNDED: ['IN_PROGRESS'],
  IN_PROGRESS: ['SUBMITTED', 'UNDER_REVIEW'],
  SUBMITTED: ['UNDER_REVIEW', 'REVISION_REQUESTED', 'APPROVED'],
  UNDER_REVIEW: ['REVISION_REQUESTED', 'APPROVED'],
  REVISION_REQUESTED: ['RESUBMITTED'],
  RESUBMITTED: ['UNDER_REVIEW', 'REVISION_REQUESTED', 'APPROVED'],
  APPROVED: ['PAYMENT_RELEASED'],
  PAYMENT_RELEASED: ['COMPLETED'],
  COMPLETED: [],
};

export function canTransitionProject(from: FullProjectStatus, to: FullProjectStatus): boolean {
  return PROJECT_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canTransitionProposal(from: FullProposalStatus, to: FullProposalStatus): boolean {
  return PROPOSAL_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canTransitionMilestone(from: FullMilestoneStatus, to: FullMilestoneStatus): boolean {
  return MILESTONE_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getStatusBadgeVariant(
  status: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral' {
  const s = status.toUpperCase();
  if (['COMPLETED', 'APPROVED', 'PAYMENT_RELEASED', 'ACCEPTED', 'ACTIVE', 'OPEN', 'RESOLVED'].includes(s)) {
    return 'success';
  }
  if (['FUNDED', 'IN_PROGRESS', 'SHORTLISTED', 'RESUBMITTED', 'PROPOSALS_RECEIVED'].includes(s)) {
    return 'primary';
  }
  if (['SUBMITTED', 'UNDER_REVIEW', 'REVISION_REQUESTED', 'PENDING', 'PENDING_VERIFICATION', 'ON_HOLD'].includes(s)) {
    return 'warning';
  }
  if (['REJECTED', 'CANCELLED', 'DISPUTED', 'SUSPENDED', 'WITHDRAWN', 'EXPIRED', 'HIGH'].includes(s)) {
    return 'danger';
  }
  return 'neutral';
}
