import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, FolderCheck, MessageSquare, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';

export const HiredFreelancersPage: React.FC = () => {
  const { contracts } = useApp();
  const navigate = useNavigate();

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Hired Freelancers ({contracts.length})
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active contractors engaged under milestone escrow agreements.
            </p>
          </div>
          <Link to="/client/freelancers">
            <Button variant="primary" size="sm">Hire Additional Talent</Button>
          </Link>
        </div>

        {contracts.length === 0 ? (
          <EmptyState
            title="No Hired Freelancers Yet"
            description="Review incoming proposals or browse specialists to create your first milestone contract."
            actionLabel="Browse Talent"
            onAction={() => navigate('/client/freelancers')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {contracts.map((c) => (
              <Card key={c.id} hoverEffect className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={c.freelancerName} size="lg" status="online" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{c.freelancerName}</h2>
                        <Badge variant="success" size="sm">
                          <ShieldCheck className="w-3 h-3 mr-1" /> {c.status}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">{c.freelancerRole}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      ${c.amount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                      ${c.escrowLocked.toLocaleString()} Escrowed
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1.5">
                  <p className="font-extrabold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Current: {c.milestoneCurrent} · Due {c.dueDate}
                  </p>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1">
                    <div className="h-full bg-brand-500 rounded-full" style={{ width: `${c.progress}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Button variant="ghost" size="sm" onClick={() => navigate('/client/messages')}>
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Button>
                  <div className="flex gap-2">
                    <Link to={`/client/contracts/${c.id}/confirmation`}>
                      <Button variant="outline" size="sm">
                        <FolderCheck className="w-3.5 h-3.5" /> Contract
                      </Button>
                    </Link>
                    <Link to={`/workspace/${c.id}`}>
                      <Button variant="primary" size="sm">
                        Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
