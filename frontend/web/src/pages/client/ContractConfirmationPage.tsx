import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FolderCheck, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';

export const ContractConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { contracts } = useApp();

  const contract = contracts.find((c) => String(c.id) === id) || contracts[0];

  return (
    <DashboardLayout role="client">
      <div className="max-w-3xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-8 sm:p-10 text-center space-y-6 border-t-4 border-t-emerald-500">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="success" size="md">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Contract Active · Escrow Initialized
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Contract Dispatched &amp; Confirmed!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Reference #{contract?.id} · {contract?.title}
            </p>
          </div>

          {contract && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-slate-400 block">Hired Specialist</span>
                <span className="font-extrabold text-slate-900 dark:text-white">{contract.freelancerName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Contract Budget</span>
                <span className="font-extrabold text-brand-600 dark:text-brand-400">
                  ${contract.amount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Escrow Locked</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  ${contract.escrowLocked.toLocaleString()} Protected
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/workspace/${contract?.id || 1}`}>
              <Button variant="primary" size="lg">
                Open Project Workspace <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/client/contracts">
              <Button variant="outline">
                <FolderCheck className="w-4 h-4" /> View All Contracts
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
