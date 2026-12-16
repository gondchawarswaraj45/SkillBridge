import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FolderCheck, AlertTriangle, CheckCircle2, DollarSign } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, contracts, milestones, transactions, updateContractStatus } = useApp();
  const { addAuditLog } = usePlatform();

  const contract = contracts.find((c) => String(c.id) === id);

  if (!contract) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Contract Not Found"
            description="No contract record matches this ID."
            actionLabel="All Contracts"
            onAction={() => navigate('/admin/contracts')}
          />
        </div>
      </AdminLayout>
    );
  }

  const contractMilestones = milestones.filter((m) => m.contractId === contract.id);
  const contractTxns = transactions.filter((t) => t.contractId === contract.id);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <div className="flex items-center gap-2">
              <Badge variant="primary" size="sm">CONTRACT #{contract.id}</Badge>
              <Badge variant={contract.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                {contract.status}
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderCheck className="w-6 h-6 text-brand-500" /> {contract.title}
            </h1>
            <p className="text-xs text-slate-500">
              {contract.clientName} ↔ {contract.freelancerName} ({contract.freelancerRole}) · Due {contract.dueDate}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                updateContractStatus(contract.id, 'DISPUTED');
                addAuditLog(currentUser.name, 'CONTRACT_FLAGGED', `CON-${contract.id}`, 'Marked contract DISPUTED');
              }}
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Mark Disputed
            </Button>
            <Button
              size="sm"
              variant="success"
              onClick={() => {
                updateContractStatus(contract.id, 'COMPLETED');
                addAuditLog(currentUser.name, 'CONTRACT_COMPLETED', `CON-${contract.id}`, 'Marked contract COMPLETED');
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4"><span className="text-[11px] text-slate-400 font-bold">Total Contract Value</span><p className="text-xl font-extrabold mt-1">${contract.amount.toLocaleString()}</p></Card>
          <Card className="p-4"><span className="text-[11px] text-slate-400 font-bold">Escrow Vault Locked</span><p className="text-xl font-extrabold text-emerald-600 mt-1">${contract.escrowLocked.toLocaleString()}</p></Card>
          <Card className="p-4"><span className="text-[11px] text-slate-400 font-bold">Completion Progress</span><p className="text-xl font-extrabold mt-1">{contract.progress}%</p></Card>
          <Card className="p-4"><span className="text-[11px] text-slate-400 font-bold">Started On</span><p className="text-sm font-extrabold mt-1">{contract.startedAt}</p></Card>
        </div>

        <Card className="p-6 space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Scope &amp; Payment Terms</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">{contract.scopeSummary || 'Milestone escrow deliverables governed by SkillBridge Standard Agreement.'}</p>
          <p className="text-xs font-bold text-brand-600 dark:text-brand-400">{contract.paymentTerms || 'Fixed milestone escrow payouts upon deliverable sign-off.'}</p>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Milestones ({contractMilestones.length})</h2>
            {contractMilestones.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs flex items-center justify-between">
                <div>
                  <p className="font-bold">#{m.num} · {m.title}</p>
                  <p className="text-slate-400">{m.date}</p>
                </div>
                <Badge variant="primary" size="sm">${m.amount} · {m.status}</Badge>
              </div>
            ))}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-500" /> Associated Payments ({contractTxns.length})
            </h2>
            {contractTxns.map((t) => (
              <Link
                key={t.id}
                to={`/admin/payments/${t.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <span className="font-bold">{t.id} · {t.status}</span>
                <span className="font-extrabold text-emerald-600">${t.amount.toLocaleString()}</span>
              </Link>
            ))}
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
