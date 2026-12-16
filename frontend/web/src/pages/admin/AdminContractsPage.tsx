import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FolderCheck, Eye, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp, ContractRecord } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminContractsPage: React.FC = () => {
  const location = useLocation();
  const { currentUser, contracts, milestones, updateContractStatus } = useApp();
  const { addAuditLog } = usePlatform();

  const isMonitoring = location.pathname.includes('contract-monitoring');
  const [filter, setFilter] = useState<'ALL' | ContractRecord['status']>('ALL');

  const visible = useMemo(() => {
    return contracts.filter((c) => {
      if (isMonitoring) {
        const hasPendingOrRevision = milestones.some(
          (m) => m.contractId === c.id && (m.status === 'REVISION_REQUESTED' || m.status === 'PENDING')
        );
        return c.status === 'DISPUTED' || c.status === 'CANCELLED' || c.status === 'PENDING' || hasPendingOrRevision;
      }
      return filter === 'ALL' || c.status === filter;
    });
  }, [contracts, milestones, isMonitoring, filter]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderCheck className="w-6 h-6 text-brand-500" />{' '}
              {isMonitoring ? 'Contract SLA & Risk Monitoring' : 'All Platform Contracts'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitor delayed projects, overdue milestones, inactive agreements, and disputed escrow contracts.
            </p>
          </div>
          <Link to={isMonitoring ? '/admin/contracts' : '/admin/contract-monitoring'}>
            <Button size="sm" variant="outline">
              {isMonitoring ? 'All Contracts' : 'Risk & Overdue Monitor'}
            </Button>
          </Link>
        </div>

        {!isMonitoring && (
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'ACTIVE', 'PENDING', 'COMPLETED', 'DISPUTED', 'CANCELLED'] as const).map((st) => (
              <Button
                key={st}
                size="sm"
                variant={filter === st ? 'primary' : 'outline'}
                onClick={() => setFilter(st)}
              >
                {st}
              </Button>
            ))}
          </div>
        )}

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4">Contract</th>
                  <th className="px-5 py-4">Client ↔ Freelancer</th>
                  <th className="px-5 py-4">Amount / Escrow</th>
                  <th className="px-5 py-4">Progress</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                      <span className="text-[11px] text-slate-400">Due: {c.dueDate}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {c.clientName} ↔ {c.freelancerName}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-slate-900 dark:text-white">${c.amount.toLocaleString()}</span>
                      <span className="block text-[11px] text-emerald-600">${c.escrowLocked.toLocaleString()} locked</span>
                    </td>
                    <td className="px-5 py-4 font-bold">{c.progress}%</td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          c.status === 'COMPLETED'
                            ? 'success'
                            : c.status === 'DISPUTED' || c.status === 'CANCELLED'
                            ? 'danger'
                            : 'primary'
                        }
                        size="sm"
                      >
                        {c.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      <Link to={`/admin/contracts/${c.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      {c.status !== 'DISPUTED' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            updateContractStatus(c.id, 'DISPUTED');
                            addAuditLog(currentUser.name, 'CONTRACT_DISPUTED', `CON-${c.id}`, `Escalated "${c.title}" to dispute monitor.`);
                          }}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {c.status !== 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => {
                            updateContractStatus(c.id, 'COMPLETED');
                            addAuditLog(currentUser.name, 'CONTRACT_COMPLETED', `CON-${c.id}`, `Marked "${c.title}" completed.`);
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};
