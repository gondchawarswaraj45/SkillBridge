import type { UserRole } from '@skillbridge/shared';

export type PlatformAction =
  | 'POST_PROJECT'
  | 'EDIT_OWN_PROJECT'
  | 'BROWSE_PROJECTS'
  | 'SUBMIT_PROPOSAL'
  | 'EDIT_OWN_PROPOSAL'
  | 'VIEW_PROJECT_PROPOSALS'
  | 'ACCEPT_PROPOSAL'
  | 'REJECT_PROPOSAL'
  | 'CREATE_CONTRACT'
  | 'VIEW_OWN_CONTRACT'
  | 'CREATE_PROJECT_TASKS'
  | 'SUBMIT_DELIVERABLES'
  | 'APPROVE_DELIVERABLES'
  | 'REQUEST_REVISION'
  | 'RELEASE_MILESTONE_PAYMENT'
  | 'VIEW_OWN_EARNINGS'
  | 'REQUEST_WITHDRAWAL'
  | 'MANAGE_ALL_USERS'
  | 'SUSPEND_USERS'
  | 'MONITOR_PROJECTS'
  | 'RESOLVE_DISPUTES'
  | 'MANAGE_CATEGORIES'
  | 'MONITOR_AI_USAGE';

interface PermissionContext {
  userId?: string;
  ownerId?: string;
  participantIds?: string[];
  proposalStatus?: string;
}

export function canPerform(
  role: UserRole | null | undefined,
  action: PlatformAction,
  ctx: PermissionContext = {}
): boolean {
  if (action === 'BROWSE_PROJECTS') return true;
  if (!role) return false;

  const isOwner = Boolean(ctx.userId && ctx.ownerId && ctx.userId === ctx.ownerId);
  const isParticipant = Boolean(
    ctx.userId && ctx.participantIds && ctx.participantIds.includes(ctx.userId)
  );

  switch (action) {
    case 'POST_PROJECT':
    case 'ACCEPT_PROPOSAL':
    case 'REJECT_PROPOSAL':
    case 'APPROVE_DELIVERABLES':
    case 'REQUEST_REVISION':
    case 'RELEASE_MILESTONE_PAYMENT':
      return role === 'CLIENT' && (ctx.ownerId ? isOwner : true);

    case 'EDIT_OWN_PROJECT':
    case 'VIEW_PROJECT_PROPOSALS':
      return role === 'ADMIN' || (role === 'CLIENT' && (ctx.ownerId ? isOwner : true));

    case 'CREATE_CONTRACT':
      return role === 'CLIENT' || role === 'ADMIN';

    case 'SUBMIT_PROPOSAL':
    case 'SUBMIT_DELIVERABLES':
    case 'VIEW_OWN_EARNINGS':
    case 'REQUEST_WITHDRAWAL':
      return role === 'FREELANCER';

    case 'EDIT_OWN_PROPOSAL': {
      const editableStatuses = ['DRAFT', 'SUBMITTED'];
      const statusAllowed = !ctx.proposalStatus || editableStatuses.includes(ctx.proposalStatus);
      return role === 'FREELANCER' && statusAllowed && (ctx.ownerId ? isOwner : true);
    }

    case 'VIEW_OWN_CONTRACT':
    case 'CREATE_PROJECT_TASKS':
      return role === 'ADMIN' || (ctx.participantIds ? isParticipant : role === 'CLIENT' || role === 'FREELANCER');

    case 'MANAGE_ALL_USERS':
    case 'SUSPEND_USERS':
    case 'MONITOR_PROJECTS':
    case 'RESOLVE_DISPUTES':
    case 'MANAGE_CATEGORIES':
    case 'MONITOR_AI_USAGE':
      return role === 'ADMIN';

    default:
      return false;
  }
}

export function getHomeDashboardForRole(role: UserRole | null | undefined): string {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'CLIENT') return '/client/dashboard';
  if (role === 'FREELANCER') return '/freelancer/dashboard';
  return '/';
}
