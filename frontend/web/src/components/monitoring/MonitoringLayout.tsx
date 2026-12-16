import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckSquare,
  Clock,
  DollarSign,
  FileCheck2,
  FolderGit2,
  GitPullRequest,
  Kanban,
  Layers,
  LayoutDashboard,
  Milestone as MilestoneIcon,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useApp } from '@/context/AppContext';
import { useMonitoring, type ComputedProjectSnapshot } from '@/context/MonitoringContext';
import { cn } from '@/utils/cn';

export interface MonitoringScopeResult {
  projectId: number;
  role: 'client' | 'freelancer' | 'admin';
  baseMonitoringPath: string;
  projectBasePath: string;
  snapshot: ComputedProjectSnapshot;
}

export function useMonitoringScope(): MonitoringScopeResult {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { currentUser } = useApp();
  const { getProjectSnapshot } = useMonitoring();

  const projectId = Number(id) || 1;
  const role: 'client' | 'freelancer' | 'admin' = location.pathname.startsWith('/admin')
    ? 'admin'
    : location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : currentUser.role === 'ADMIN'
    ? 'admin'
    : currentUser.role === 'CLIENT'
    ? 'client'
    : 'freelancer';

  const projectBasePath =
    role === 'admin'
      ? `/admin/projects/${projectId}`
      : role === 'client'
      ? `/client/projects/${projectId}`
      : `/freelancer/projects/${projectId}`;

  const baseMonitoringPath = `${projectBasePath}/monitoring`;
  const snapshot = getProjectSnapshot(projectId);

  return { projectId, role, baseMonitoringPath, projectBasePath, snapshot };
}

export const MonitoringLayout: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const location = useLocation();
  const { projectId, role, baseMonitoringPath, projectBasePath, snapshot } = useMonitoringScope();
  const { activeTimer } = useMonitoring();

  const effectiveRolePath = role === 'admin' ? 'client' : role;
  const navItems = [
    { label: '1. Project Overview', href: role === 'client' ? `${projectBasePath}/workspace` : role === 'admin' ? `/admin/projects/${projectId}` : projectBasePath, icon: <Layers className="w-3.5 h-3.5" /> },
    { label: '2. Monitoring Dashboard', href: baseMonitoringPath, icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { label: '3. Time & Schedule', href: `${baseMonitoringPath}/time`, icon: <Clock className="w-3.5 h-3.5" /> },
    { label: '4. Cost & Budget', href: `${baseMonitoringPath}/budget`, icon: <DollarSign className="w-3.5 h-3.5" /> },
    { label: '5. Features & Scope', href: `${baseMonitoringPath}/features`, icon: <CheckSquare className="w-3.5 h-3.5" /> },
    { label: '6. Task Monitoring', href: `${baseMonitoringPath}/tasks`, icon: <Kanban className="w-3.5 h-3.5" /> },
    { label: '7. Milestones', href: `${baseMonitoringPath}/milestones`, icon: <MilestoneIcon className="w-3.5 h-3.5" /> },
    { label: '8. Quality & Testing', href: `${baseMonitoringPath}/quality`, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { label: '9. Resources & Team', href: `${baseMonitoringPath}/resources`, icon: <Users className="w-3.5 h-3.5" /> },
    { label: '10. Risks & Issues', href: `${baseMonitoringPath}/risks`, icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    { label: '11. Deliverables', href: `${baseMonitoringPath}/deliverables`, icon: <FolderGit2 className="w-3.5 h-3.5" /> },
    { label: '12. Activity & Meetings', href: `${baseMonitoringPath}/activity`, icon: <Activity className="w-3.5 h-3.5" /> },
    { label: '13. Performance & EVM', href: `${baseMonitoringPath}/performance`, icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { label: '14. AI Assistant', href: `${baseMonitoringPath}/ai`, icon: <Sparkles className="w-3.5 h-3.5" /> },
    ...(role !== 'admin'
      ? [
          { label: '15. Change Requests', href: `/${effectiveRolePath}/projects/${projectId}/change-requests`, icon: <GitPullRequest className="w-3.5 h-3.5" /> },
          { label: '16. Contracts', href: `/${effectiveRolePath}/contracts`, icon: <FileCheck2 className="w-3.5 h-3.5" /> },
          { label: '17. Payments', href: role === 'client' ? '/client/billing' : '/freelancer/wallet', icon: <Settings className="w-3.5 h-3.5" /> },
        ]
      : []),
  ];

  const healthVariant =
    snapshot.health.status === 'GREEN'
      ? 'success'
      : snapshot.health.status === 'YELLOW'
      ? 'warning'
      : 'danger';

  const body = (
    <div className="space-y-5">
      {/* Header */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BackButton />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {title}
                </h1>
                <Badge variant={healthVariant} size="sm">
                  {snapshot.health.status} · {snapshot.health.label}
                </Badge>
                <Badge variant="secondary" size="sm">
                  Baseline: ₹{snapshot.baseline.originalContractAmount.toLocaleString()}
                </Badge>
                {role === 'admin' && (
                  <Badge variant="warning" size="sm">Read-Only Admin Governance</Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subtitle || `${snapshot.title} · Client: ${snapshot.clientName} · Lead: ${snapshot.freelancerName}`}
              </p>
            </div>
          </div>

          {activeTimer && (
            <Badge variant="primary" size="sm">
              ⏱ Timer Active: {Math.floor(activeTimer.accumulatedSeconds / 60)}m {activeTimer.accumulatedSeconds % 60}s
            </Badge>
          )}
        </div>
      </Card>

      {/* Monitoring Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-3 p-3 space-y-1">
          <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Monitoring Control Center
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {navItems.map((item) => {
              const active = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors',
                    active
                      ? 'bg-brand-500 text-white shadow-soft-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </Card>

        <div className="lg:col-span-9 space-y-5">{children}</div>
      </div>
    </div>
  );

  if (role === 'admin') {
    return <AdminLayout>{body}</AdminLayout>;
  }
  return <DashboardLayout role={role}>{body}</DashboardLayout>;
};
