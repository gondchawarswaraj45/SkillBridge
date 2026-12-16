import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';

export const ClientContractsPage: React.FC = () => {
  const { contracts } = useApp();

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Client Contracts</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supervise active engineering deliverables, Kanban boards, and escrow milestones
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {contracts.map((c) => (
            <Card key={c.id} className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="primary" size="sm">{c.status}</Badge>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">{c.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Freelancer:{' '}
                      <span className="font-bold text-slate-700 dark:text-slate-200">{c.freelancerName}</span> (
                      {c.freelancerRole})
                    </p>
                  </div>
                  <p className="text-lg font-extrabold text-accent-600 dark:text-accent-400">
                    ${c.amount.toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Milestone:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{c.milestoneCurrent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Escrow Held:</span>
                    <span className="font-bold text-emerald-600">${c.escrowLocked.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Due {c.dueDate}
                </span>
                <Link to={`/workspace/${c.id}`}>
                  <Button variant="primary" size="sm" className="gap-1.5">
                    Open Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
