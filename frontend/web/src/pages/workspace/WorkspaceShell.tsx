import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Activity,
  Award,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileCheck2,
  FileText,
  FolderOpen,
  Kanban,
  Layers,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Upload,
  Video,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp, ContractRecord, Milestone, WorkspaceActivity, WorkspaceFile } from '@/context/AppContext';
import { cn } from '@/utils/cn';

export type WorkspaceSection =
  | 'overview'
  | 'contract'
  | 'milestones'
  | 'kanban'
  | 'files'
  | 'deliverables'
  | 'revisions'
  | 'activity'
  | 'completion';

export interface WorkspaceScope {
  portalRole: 'client' | 'freelancer';
  contract: ContractRecord;
  basePath: string;
  overviewHref: string;
  contractHref: string;
  effectiveContractId: number;
  contractMilestones: Milestone[];
  contractFiles: WorkspaceFile[];
  contractActivities: WorkspaceActivity[];
}

export function useWorkspaceScope(): WorkspaceScope {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { currentUser, contracts, milestones, workspaceFiles, workspaceActivities } = useApp();

  const portalRole: 'client' | 'freelancer' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : currentUser.role === 'CLIENT'
    ? 'client'
    : 'freelancer';

  const contract = contracts.find((c) => String(c.id) === id) || contracts[0];
  const cid = contract?.id || 1;

  const basePath = location.pathname.startsWith('/freelancer/projects')
    ? `/freelancer/projects/${cid}`
    : location.pathname.startsWith('/client/projects')
    ? `/client/projects/${cid}`
    : `/workspace/${cid}`;

  const overviewHref =
    portalRole === 'client' && basePath.startsWith('/client/projects')
      ? `${basePath}/workspace`
      : basePath;

  const contractHref =
    portalRole === 'client'
      ? `/client/contracts/${cid}`
      : `${basePath}/contract`;

  const specificMilestones = milestones.filter((m) => (m.contractId ?? 1) === cid);
  const effectiveContractId = specificMilestones.length > 0 ? cid : 1;
  const contractMilestones =
    specificMilestones.length > 0
      ? specificMilestones
      : milestones.filter((m) => (m.contractId ?? 1) === 1);

  const contractFiles = workspaceFiles.filter((f) => f.contractId === cid);
  const specificActivities = workspaceActivities.filter((a) => a.contractId === cid);
  const contractActivities =
    specificActivities.length > 0 ? specificActivities : workspaceActivities;

  return {
    portalRole,
    contract,
    basePath,
    overviewHref,
    contractHref,
    effectiveContractId,
    contractMilestones,
    contractFiles,
    contractActivities,
  };
}

export function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface WorkspaceShellProps {
  activeSection: WorkspaceSection;
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({ activeSection, children }) => {
  const {
    portalRole,
    contract,
    basePath,
    overviewHref,
    contractHref,
    contractMilestones,
  } = useWorkspaceScope();

  const deliverablesHref =
    portalRole === 'client' ? `${basePath}/review` : `${basePath}/submit-work`;
  const completionHref =
    portalRole === 'client'
      ? `/client/projects/${contract.id}/completion`
      : `${basePath}/completion`;

  const pendingReviewCount = contractMilestones.filter(
    (m) =>
      m.status === 'UNDER_REVIEW' ||
      m.status === 'IN_REVIEW' ||
      m.status === 'SUBMITTED' ||
      m.status === 'RESUBMITTED'
  ).length;
  const revisionCount = contractMilestones.filter((m) => m.status === 'REVISION_REQUESTED').length;

  const navItems = [
    { id: 'overview', label: 'Overview', href: overviewHref, icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'monitoring', label: 'AI Monitoring', href: `/${portalRole}/projects/${contract.id}/monitoring`, icon: <Activity className="w-3.5 h-3.5 text-brand-500" /> },
    { id: 'milestones', label: 'Milestones', href: `${basePath}/milestones`, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'kanban', label: 'Tasks / Kanban', href: `${basePath}/kanban`, icon: <Kanban className="w-3.5 h-3.5" /> },
    { id: 'files', label: 'Files', href: `${basePath}/files`, icon: <FolderOpen className="w-3.5 h-3.5" /> },
    {
      id: 'deliverables',
      label: portalRole === 'client' ? 'Review Work' : 'Submit Work',
      href: deliverablesHref,
      icon: portalRole === 'client' ? <FileCheck2 className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />,
      badge: portalRole === 'client' && pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    {
      id: 'revisions',
      label: 'Revisions',
      href: `${basePath}/revisions`,
      icon: <RotateCcw className="w-3.5 h-3.5" />,
      badge: revisionCount > 0 ? revisionCount : undefined,
    },
    { id: 'chat', label: 'Chat', href: `/${portalRole}/messages`, icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'meetings', label: 'Meetings', href: `/${portalRole}/meetings`, icon: <Video className="w-3.5 h-3.5" /> },
    { id: 'calendar', label: 'Calendar', href: `/${portalRole}/calendar`, icon: <Calendar className="w-3.5 h-3.5" /> },
    {
      id: 'payments',
      label: 'Payments',
      href: portalRole === 'client' ? '/client/payments' : '/freelancer/earnings',
      icon: <DollarSign className="w-3.5 h-3.5" />,
    },
    { id: 'activity', label: 'Activity Log', href: `${basePath}/activity`, icon: <Activity className="w-3.5 h-3.5" /> },
  ];

  return (
    <DashboardLayout role={portalRole}>
      <div className="space-y-5">
        <BackButton />

        <Card className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={contract.status === 'COMPLETED' ? 'success' : 'primary'} size="sm">
                  {contract.status} CONTRACT #{contract.id}
                </Badge>
                <Badge variant="outline" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1 text-emerald-500" />
                  ${contract.escrowLocked.toLocaleString()} Escrow Locked
                </Badge>
                <Badge variant="neutral" size="sm">
                  {portalRole === 'client' ? 'Client View' : 'Freelancer View'}
                </Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                {contract.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Client: <span className="font-bold text-slate-700 dark:text-slate-200">{contract.clientName}</span> ·
                Specialist: <span className="font-bold text-slate-700 dark:text-slate-200"> {contract.freelancerName}</span> ·
                Due <span className="font-semibold">{contract.dueDate}</span> · Progress{' '}
                <span className="font-extrabold text-brand-600 dark:text-brand-400">{contract.progress}%</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link to={contractHref}>
                <Button variant={activeSection === 'contract' ? 'primary' : 'outline'} size="sm" className="gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Contract Terms
                </Button>
              </Link>
              {portalRole === 'client' && (
                <Link to={completionHref}>
                  <Button
                    variant={activeSection === 'completion' ? 'primary' : 'secondary'}
                    size="sm"
                    className="gap-1.5"
                  >
                    {contract.status === 'COMPLETED' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Award className="w-3.5 h-3.5" />
                    )}
                    Project Completion
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.href}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-brand-500 text-white shadow-soft-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none',
                        isActive ? 'bg-white/25 text-white' : 'bg-amber-500 text-white'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </Card>

        {children}
      </div>
    </DashboardLayout>
  );
};
