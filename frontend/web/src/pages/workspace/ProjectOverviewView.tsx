import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Kanban,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ActivityTimeline } from '@/components/workspace/ActivityTimeline';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';

export const ProjectOverviewView: React.FC = () => {
  const {
    portalRole,
    contract,
    basePath,
    contractHref,
    contractMilestones,
    contractActivities,
  } = useWorkspaceScope();

  const completedCount = contractMilestones.filter((m) => m.status === 'COMPLETED').length;
  const pendingCount = contractMilestones.filter((m) => m.status !== 'COMPLETED').length;
  const releasedTotal = contractMilestones
    .filter((m) => m.status === 'COMPLETED')
    .reduce((acc, m) => acc + m.amount, 0);

  return (
    <WorkspaceShell activeSection="overview">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Contract Budget"
            value={`$${contract.amount.toLocaleString()}`}
            icon={<DollarSign className="w-5 h-5" />}
            iconBgColor="bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400"
          />
          <StatCard
            title="Completed Milestones"
            value={`${completedCount} / ${contractMilestones.length}`}
            icon={<CheckCircle2 className="w-5 h-5" />}
            iconBgColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400"
          />
          <StatCard
            title="Pending / Active Phases"
            value={pendingCount}
            icon={<Layers className="w-5 h-5" />}
            iconBgColor="bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400"
          />
          <StatCard
            title="Escrow Locked / Released"
            value={`$${contract.escrowLocked.toLocaleString()} / $${releasedTotal.toLocaleString()}`}
            icon={<ShieldCheck className="w-5 h-5" />}
            iconBgColor="bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-500" /> Project &amp; Contract Summary
              </h2>
              <Badge variant="outline" size="sm">
                Deadline: {contract.dueDate}
              </Badge>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {contract.scopeSummary ||
                `Shared execution workspace for "${contract.title}". All milestones follow SkillBridge's strictly enforced escrow lifecycle from funding through implementation, review, and release.`}
            </p>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-500">Overall Delivery Progress</span>
                <span className="text-brand-600 dark:text-brand-400">{contract.progress}% Complete</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all"
                  style={{ width: `${contract.progress}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-brand-500" /> Client Organization
                </span>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{contract.clientName}</p>
                <p className="text-xs text-slate-500">Started {contract.startedAt}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Contracted Specialist
                </span>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{contract.freelancerName}</p>
                <p className="text-xs text-slate-500">{contract.freelancerRole}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link to={`${basePath}/milestones`}>
                <Button variant="primary" size="sm" className="gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Manage Milestones
                </Button>
              </Link>
              <Link to={`${basePath}/kanban`}>
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <Kanban className="w-3.5 h-3.5" /> Open Kanban Board
                </Button>
              </Link>
              <Link to={contractHref}>
                <Button variant="outline" size="sm" className="gap-1.5">
                  Contract Terms <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              {portalRole === 'client' && (
                <Link to={`/client/projects/${contract.id}/completion`}>
                  <Button variant="outline" size="sm">Complete Project</Button>
                </Link>
              )}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-500" /> Milestone Roadmap
              </h2>
              <Link to={`${basePath}/milestones`} className="text-xs font-bold text-brand-500 hover:underline">
                View All →
              </Link>
            </div>

            <div className="space-y-2.5">
              {contractMilestones.map((m) => {
                const badge = milestoneStatusMeta(m.status);
                return (
                  <Link
                    key={`${contract.id}-${m.num}`}
                    to={`${basePath}/milestones/${m.num}`}
                    className="block p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 hover:border-brand-400 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        #{m.num} {m.title}
                      </span>
                      <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {m.date}
                      </span>
                      <span className="font-extrabold text-slate-800 dark:text-slate-200">
                        ${m.amount.toLocaleString()}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>
        </div>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-500" /> Recent Workspace Activity
            </h2>
            <Link to={`${basePath}/activity`} className="text-xs font-bold text-brand-500 hover:underline">
              Full Audit Log →
            </Link>
          </div>

          <ActivityTimeline activities={contractActivities} limit={4} showFilter={false} />
        </Card>
      </div>
    </WorkspaceShell>
  );
};
