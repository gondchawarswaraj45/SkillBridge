import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  Clock,
  FileCheck2,
  FolderKanban,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, ContractRecord } from '@/context/AppContext';
import { cn } from '@/utils/cn';

const TABS: { id: 'ALL' | ContractRecord['status']; label: string }[] = [
  { id: 'ALL', label: 'All Projects' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'CANCELLED', label: 'Cancelled' },
  { id: 'DISPUTED', label: 'Disputed' },
];

export const FreelancerMyProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const { contracts, milestones } = useApp();
  const [activeTab, setActiveTab] = useState<'ALL' | ContractRecord['status']>('ALL');
  const [query, setQuery] = useState('');

  const filteredContracts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contracts.filter((c) => {
      const tabOk = activeTab === 'ALL' || c.status === activeTab;
      const queryOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.milestoneCurrent.toLowerCase().includes(q);
      return tabOk && queryOk;
    });
  }, [contracts, activeTab, query]);

  const statusVariant = (status: ContractRecord['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'primary';
      case 'COMPLETED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'DISPUTED':
      case 'CANCELLED':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Projects
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Manage active contracts, funded milestones, Kanban boards, and client deliverables.
            </p>
          </div>
          <Link to="/freelancer/jobs">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Briefcase className="w-4 h-4" /> Browse Open Projects
            </Button>
          </Link>
        </div>

        <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((t) => {
              const count = t.id === 'ALL' ? contracts.length : contracts.filter((c) => c.status === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                    activeTab === t.id
                      ? 'bg-brand-500 text-white shadow-soft-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  )}
                >
                  {t.label} ({count})
                </button>
              );
            })}
          </div>
          <div className="w-full lg:w-72">
            <Input
              placeholder="Search projects or clients..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </Card>

        {filteredContracts.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6" />}
            title="No projects in this status"
            description="Submit proposals on active marketplace roles to launch new contract workspaces."
            actionLabel="Browse Open Projects"
            onAction={() => navigate('/freelancer/jobs')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredContracts.map((c) => {
              const ms = milestones.filter((m) => (m.contractId ?? 1) === c.id);
              const nextMilestone = ms.find((m) => m.status !== 'COMPLETED') || ms[0];

              return (
                <Card key={c.id} className="p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant={statusVariant(c.status)} size="sm">{c.status}</Badge>
                          <span className="text-[11px] font-mono text-slate-400">Contract #{c.id}</span>
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                          {c.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Client: <span className="font-bold text-slate-700 dark:text-slate-200">{c.clientName}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400">
                          ${c.amount.toLocaleString()}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <ShieldCheck className="w-3 h-3" /> ${c.escrowLocked.toLocaleString()} escrow
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Start Date</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-brand-500" /> {c.startedAt}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Deadline</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-amber-500" /> {c.dueDate}
                        </span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
                        <span className="text-slate-400 block text-[11px]">Next Active Milestone</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {nextMilestone ? `Milestone #${nextMilestone.num}: ${nextMilestone.title}` : c.milestoneCurrent}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-500">Completion Progress</span>
                        <span className="text-brand-600 dark:text-brand-400">{c.progress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all"
                          style={{ width: `${c.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <Link to={`/freelancer/projects/${c.id}/contract`}>
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <FileCheck2 className="w-3.5 h-3.5" /> Contract Terms
                      </Button>
                    </Link>
                    <Link to={`/freelancer/projects/${c.id}/monitoring`}>
                      <Button variant="secondary" size="sm" className="gap-1.5">
                        Monitoring &amp; EVM
                      </Button>
                    </Link>
                    <Link to={`/freelancer/projects/${c.id}`}>
                      <Button variant="primary" size="sm" className="gap-1.5">
                        Open Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
