import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DollarSign,
  Download,
  Eye,
  ArrowUpRight,
  RotateCcw,
  TrendingUp,
  Check,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

const MONTHLY_REVENUE_DATA = [
  { month: 'Jul', gmv: 185000, fees: 16400 },
  { month: 'Aug', gmv: 214000, fees: 19800 },
  { month: 'Sep', gmv: 249000, fees: 24500 },
  { month: 'Oct', gmv: 298000, fees: 28900 },
  { month: 'Nov', gmv: 356000, fees: 34200 },
  { month: 'Dec', gmv: 418000, fees: 41600 },
];

const CATEGORY_REVENUE = [
  { category: 'Web & Backend', revenue: 48200 },
  { category: 'AI & ML', revenue: 36400 },
  { category: 'Mobile Apps', revenue: 27900 },
  { category: 'UI/UX Design', revenue: 18500 },
  { category: 'DevOps', revenue: 11000 },
];

function paymentBadgeVariant(status: string): 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === 'RELEASED' || status === 'COMPLETED') return 'success';
  if (status === 'LOCKED' || status === 'PENDING') return 'warning';
  if (status === 'FAILED') return 'danger';
  return 'neutral';
}

export const AdminPaymentsPage: React.FC = () => {
  const { transactions } = useApp();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
        const q = search.trim().toLowerCase();
        return (
          !q ||
          t.id.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.party.toLowerCase().includes(q)
        );
      }),
    [transactions, statusFilter, search]
  );

  const totalVolume = transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalFees = transactions.reduce((sum, t) => sum + t.fee, 0);

  const exportCsv = () => {
    const csv = ['ID,Date,Description,Party,Amount,Fee,Status']
      .concat(
        filtered.map(
          (t) => `${t.id},"${t.date}","${t.description}","${t.party}",${t.amount},${t.fee},${t.status}`
        )
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillbridge_admin_payments.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV Exported', 'Downloaded skillbridge_admin_payments.csv');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-emerald-500" /> All Payments &amp; Escrow Ledger
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Platform-wide ledger monitoring escrow deposits, milestone releases, payouts, and refunds.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/withdrawals">
              <Button size="sm" variant="outline">Withdrawals</Button>
            </Link>
            <Button size="sm" variant="primary" onClick={exportCsv} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StatCard title="Ledger Volume" value={`$${totalVolume.toLocaleString()}`} change={`${transactions.length} entries`} isPositive={true} />
          <StatCard title="Platform Fee Earned" value={`$${totalFees.toLocaleString()}`} change="Escrow Fee" isPositive={true} />
          <StatCard
            title="Pending Withdrawals"
            value={String(transactions.filter((t) => t.type === 'WITHDRAWAL' && t.status === 'PENDING').length)}
            change="Awaiting Review"
            isPositive={true}
          />
        </div>

        <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <input
            type="text"
            placeholder="Search TXN ID, party, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full lg:w-80 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          />
          <div className="flex flex-wrap gap-2">
            {['ALL', 'LOCKED', 'RELEASED', 'COMPLETED', 'PENDING', 'FAILED', 'REFUNDED'].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? 'primary' : 'outline'}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Fee</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono font-bold text-slate-500">{t.id}</td>
                    <td className="px-5 py-4 text-slate-500">{t.date}</td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{t.description}</p>
                      <span className="text-[11px] text-slate-400">{t.party}</span>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">${t.amount.toLocaleString()}</td>
                    <td className="px-5 py-4 text-emerald-600 font-bold">${t.fee.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <Badge variant={paymentBadgeVariant(t.status)} size="sm">{t.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link to={`/admin/payments/${t.id}`}>
                        <Button size="sm" variant="outline"><Eye className="w-3.5 h-3.5" /></Button>
                      </Link>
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

export const AdminPaymentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { transactions } = useApp();

  const txn = transactions.find((t) => t.id === id);

  if (!txn) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Transaction Not Found"
            description="No transaction record matches this reference ID."
            actionLabel="All Payments"
            onAction={() => navigate('/admin/payments')}
          />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">{txn.id}</span>
            <Badge variant={paymentBadgeVariant(txn.status)} size="sm">{txn.status}</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{txn.description}</h1>
        </div>

        <Card className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><span className="text-slate-400 block">Counterparty</span><span className="font-bold text-sm">{txn.party}</span></div>
            <div><span className="text-slate-400 block">Date Processed</span><span className="font-bold text-sm">{txn.date}</span></div>
            <div><span className="text-slate-400 block">Gross Amount</span><span className="font-extrabold text-base text-slate-900 dark:text-white">${txn.amount.toLocaleString()}</span></div>
            <div><span className="text-slate-400 block">Platform Fee</span><span className="font-extrabold text-base text-emerald-600">${txn.fee.toLocaleString()}</span></div>
            <div><span className="text-slate-400 block">Payment Channel</span><span className="font-bold">{txn.paymentMethod || 'SkillBridge Escrow Vault'}</span></div>
            <div><span className="text-slate-400 block">Invoice Reference</span><span className="font-mono font-bold">{txn.invoiceNumber || txn.id}</span></div>
          </div>
          {txn.contractId && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <Link to={`/admin/contracts/${txn.contractId}`} className="font-bold text-brand-500 hover:underline">
                Inspect Related Contract #{txn.contractId} →
              </Link>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminWithdrawalsPage: React.FC = () => {
  const { currentUser, transactions, approveWithdrawal, rejectWithdrawal } = useApp();
  const { addAuditLog } = usePlatform();

  const withdrawals = transactions.filter((t) => t.type === 'WITHDRAWAL');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ArrowUpRight className="w-6 h-6 text-brand-500" /> Freelancer Withdrawal Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Verify KYC bank compliance and approve or reject queued freelancer payout requests.
          </p>
        </div>

        <div className="space-y-4">
          {withdrawals.map((w) => (
            <Card key={w.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{w.id}</span>
                  <Badge variant={paymentBadgeVariant(w.status)} size="sm">{w.status}</Badge>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {w.party} — ${w.amount.toLocaleString()}
                </h3>
                <p className="text-xs text-slate-500">{w.description} · {w.date}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link to={`/admin/payments/${w.id}`}>
                  <Button size="sm" variant="outline">View Details</Button>
                </Link>
                {w.status === 'PENDING' && (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        rejectWithdrawal(w.id);
                        addAuditLog(currentUser.name, 'WITHDRAWAL_REJECTED', w.id, `Rejected payout of $${w.amount}`);
                      }}
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        approveWithdrawal(w.id);
                        addAuditLog(currentUser.name, 'WITHDRAWAL_APPROVED', w.id, `Approved payout of $${w.amount}`);
                      }}
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminRefundsPage: React.FC = () => {
  const { currentUser, refundRequests, processRefundRequest } = useApp();
  const { addAuditLog } = usePlatform();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-amber-500" /> Escrow Refund Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Review client escrow reversal requests and credit approved refunds back to original funding channels.
          </p>
        </div>

        <div className="space-y-4">
          {refundRequests.map((r) => (
            <Card key={r.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{r.id}</span>
                  <Badge
                    variant={r.status === 'APPROVED' ? 'success' : r.status === 'REJECTED' ? 'danger' : 'warning'}
                    size="sm"
                  >
                    {r.status}
                  </Badge>
                  <span className="text-xs font-bold text-brand-500">Ref: {r.transactionId}</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {r.clientName} — ${r.amount.toLocaleString()} ({r.projectTitle})
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{r.reason}</p>
                {r.resolutionNote && (
                  <p className="text-[11px] font-semibold text-emerald-600">Resolution: {r.resolutionNote}</p>
                )}
              </div>

              {r.status === 'PENDING' && (
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      processRefundRequest(r.id, 'REJECTED', 'Escrow deliverables verified compliant.');
                      addAuditLog(currentUser.name, 'REFUND_REJECTED', r.id, `Rejected refund for ${r.clientName}`);
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      processRefundRequest(r.id, 'APPROVED', 'Escrow refund credited to client card.');
                      addAuditLog(currentUser.name, 'REFUND_APPROVED', r.id, `Approved $${r.amount} refund`);
                    }}
                  >
                    Approve Refund
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminRevenuePage: React.FC = () => {
  const { transactions } = useApp();
  const ledgerFees = transactions.reduce((sum, t) => sum + t.fee, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-500" /> Platform Revenue &amp; Fee Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track gross transaction volume, marketplace service fee margins, monthly growth, and category distribution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StatCard title="Gross Transaction Volume" value="$1,720,000" change="+28.3% YoY" isPositive={true} />
          <StatCard title="Platform Fee Revenue" value={`$${(165400 + ledgerFees).toLocaleString()}`} change="+24.1% YoY" isPositive={true} />
          <StatCard title="Monthly Fee Growth" value="+18.4%" change="Dec Projection" isPositive={true} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Monthly Platform Fees ($)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_REVENUE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="fees" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Revenue by Category ($)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CATEGORY_REVENUE}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
