import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, Receipt, Search } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { txnStatusVariant } from '@/pages/payments/PaymentDashboardPage';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';
import { cn } from '@/utils/cn';

const STATUS_FILTERS = ['ALL', 'SUCCESSFUL', 'PENDING', 'FAILED', 'REFUNDED'] as const;

export const TransactionHistoryPage: React.FC = () => {
  const { transactions, currentUser } = useApp();
  const location = useLocation();

  const role: 'freelancer' | 'client' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : currentUser.role === 'CLIENT'
    ? 'client'
    : 'freelancer';

  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      let matchesStatus = true;
      if (statusFilter === 'SUCCESSFUL') {
        matchesStatus = t.status === 'RELEASED' || t.status === 'COMPLETED';
      } else if (statusFilter === 'PENDING') {
        matchesStatus = t.status === 'LOCKED' || t.status === 'PENDING';
      } else if (statusFilter === 'FAILED') {
        matchesStatus = t.status === 'FAILED';
      } else if (statusFilter === 'REFUNDED') {
        matchesStatus = t.status === 'REFUNDED';
      }

      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.projectTitle || '').toLowerCase().includes(q) ||
        t.party.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [transactions, statusFilter, query]);

  const handleExportCsv = () => {
    const rows = [
      'ID,Date,Type,Description,Party,Amount,Fee,Status',
      ...filtered.map(
        (t) =>
          `"${t.id}","${t.date}","${t.type}","${t.description.replace(/"/g, '""')}","${t.party}",${t.amount},${t.fee},"${t.status}"`
      ),
    ].join('\n');
    triggerTextDownload(`SkillBridge_Transactions_${role}.csv`, rows);
  };

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Receipt className="w-6 h-6 text-brand-500" /> Transaction History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Complete immutable ledger of escrow deposits, milestone releases, payouts, and declined tests. Click any row for receipt details.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 shrink-0">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>

        <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                  statusFilter === f
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="w-full lg:w-72">
            <Input
              placeholder="Search ID, project, or party..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-6 h-6" />}
            title="No matching transactions"
            description="Try clearing your search input or selecting All status filter."
          />
        ) : (
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold">
                  <tr>
                    <th className="px-6 py-3">Transaction ID</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Project / Description</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                        <Link to={`/payments/${t.id}`} className="hover:underline">
                          {t.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{t.date}</td>
                      <td className="px-6 py-4">
                        <Link to={`/payments/${t.id}`} className="font-bold text-slate-900 dark:text-white hover:text-brand-500 block">
                          {t.description}
                        </Link>
                        {t.projectTitle && (
                          <span className="text-[11px] text-slate-400">{t.projectTitle}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" size="sm">{t.type.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                        ${t.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={txnStatusVariant(t.status)} size="sm">{t.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};
