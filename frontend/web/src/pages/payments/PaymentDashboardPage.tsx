import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileText,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { useApp, TransactionItem } from '@/context/AppContext';

export function txnStatusVariant(
  status: TransactionItem['status']
): 'success' | 'warning' | 'danger' | 'neutral' | 'primary' {
  if (status === 'RELEASED' || status === 'COMPLETED') return 'success';
  if (status === 'LOCKED' || status === 'PENDING') return 'warning';
  if (status === 'FAILED') return 'danger';
  return 'neutral';
}

export const PaymentDashboardPage: React.FC = () => {
  const { currentUser, contracts, milestones, transactions } = useApp();
  const location = useLocation();

  const isFreelancer =
    location.pathname.startsWith('/freelancer') ||
    (!location.pathname.startsWith('/client') && currentUser.role === 'FREELANCER');

  const role: 'freelancer' | 'client' = isFreelancer ? 'freelancer' : 'client';

  const pendingFundingMilestones = milestones.filter(
    (m) => m.status === 'PENDING' || m.status === 'UPCOMING'
  );
  const fundedMilestones = milestones.filter(
    (m) => m.status === 'FUNDED' || m.status === 'IN_PROGRESS' || m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED'
  );
  const releasedTotal = transactions
    .filter((t) => t.type === 'MILESTONE_RELEASE')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalEscrowLocked = contracts.reduce((acc, c) => acc + c.escrowLocked, 0);
  const withdrawnTotal = transactions
    .filter((t) => t.type === 'WITHDRAWAL')
    .reduce((acc, t) => acc + t.amount, 0);
  const pendingFundingSum = pendingFundingMilestones.reduce((acc, m) => acc + m.amount, 0);

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isFreelancer ? 'Earnings & Wallet Hub' : 'Client Payments & Escrow Control'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isFreelancer
                ? 'Track milestone releases, available wallet funds, payouts, and receipts.'
                : 'Fund upcoming project milestones into protected escrow, review receipts, and manage billing methods.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isFreelancer ? (
              <>
                <Link to="/freelancer/wallet">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Wallet className="w-4 h-4" /> My Wallet
                  </Button>
                </Link>
                <Link to="/freelancer/withdraw">
                  <Button variant="primary" size="sm" className="gap-1.5">
                    <ArrowUpRight className="w-4 h-4" /> Withdraw Funds
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/settings/payment-methods">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <CreditCard className="w-4 h-4" /> Payment Methods
                  </Button>
                </Link>
                {pendingFundingMilestones[0] && (
                  <Link
                    to={`/client/payments/fund/${pendingFundingMilestones[0].num}?contractId=${
                      pendingFundingMilestones[0].contractId ?? 1
                    }`}
                  >
                    <Button variant="primary" size="sm" className="gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Fund Next Milestone
                    </Button>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        {isFreelancer ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Available Balance"
              value={`$${currentUser.balance.toLocaleString()}`}
              icon={<Wallet className="w-5 h-5" />}
              iconBgColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
            />
            <StatCard
              title="Pending Escrow Earnings"
              value={`$${currentUser.escrowLocked.toLocaleString()}`}
              icon={<ShieldCheck className="w-5 h-5" />}
              iconBgColor="bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400"
            />
            <StatCard
              title="Completed Releases"
              value={`$${releasedTotal.toLocaleString()}`}
              icon={<CheckCircle2 className="w-5 h-5" />}
              iconBgColor="bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
            />
            <StatCard
              title="Withdrawn Payouts"
              value={`$${withdrawnTotal.toLocaleString()}`}
              icon={<DollarSign className="w-5 h-5" />}
              iconBgColor="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Spending & Released"
              value={`$${(releasedTotal + totalEscrowLocked).toLocaleString()}`}
              icon={<DollarSign className="w-5 h-5" />}
              iconBgColor="bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400"
            />
            <StatCard
              title="Pending Milestone Funding"
              value={`$${pendingFundingSum.toLocaleString()}`}
              icon={<CreditCard className="w-5 h-5" />}
              iconBgColor="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
            />
            <StatCard
              title="Active Escrow Locked"
              value={`$${totalEscrowLocked.toLocaleString()}`}
              icon={<ShieldCheck className="w-5 h-5" />}
              iconBgColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
            />
            <StatCard
              title="Funded Milestones"
              value={fundedMilestones.length}
              icon={<CheckCircle2 className="w-5 h-5" />}
              iconBgColor="bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to={isFreelancer ? '/freelancer/transactions' : '/client/transactions'}>
            <Card hoverEffect className="p-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white">
              <span className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-brand-500" /> Full Transaction History
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Card>
          </Link>
          <Link to="/payments/invoices">
            <Card hoverEffect className="p-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" /> Invoices &amp; Receipts
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Card>
          </Link>
          <Link to={isFreelancer ? '/freelancer/withdrawals' : '/settings/payment-methods'}>
            <Card hoverEffect className="p-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white">
              <span className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-accent-500" />
                {isFreelancer ? 'Withdrawal History' : 'Manage Billing Methods'}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Card>
          </Link>
        </div>

        {!isFreelancer && pendingFundingMilestones.length > 0 && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Milestones Ready for Escrow Funding ({pendingFundingMilestones.length})
              </h2>
              <Badge variant="warning" size="sm">Action Needed</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingFundingMilestones.map((m) => (
                <div
                  key={`${m.contractId ?? 1}-${m.num}`}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-slate-900 dark:text-white truncate">
                      Milestone #{m.num}: {m.title}
                    </p>
                    <p className="text-slate-500 mt-0.5">{m.date}</p>
                  </div>
                  <Link
                    to={`/client/payments/fund/${m.num}?contractId=${m.contractId ?? 1}`}
                    className="shrink-0"
                  >
                    <Button variant="primary" size="sm">Fund ${m.amount.toLocaleString()}</Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
              Recent Ledger Entries
            </h2>
            <Link
              to={isFreelancer ? '/freelancer/transactions' : '/client/transactions'}
              className="text-xs font-bold text-brand-500 hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold">
                <tr>
                  <th className="px-6 py-3">Transaction ID</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.slice(0, 6).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      <Link to={`/payments/${t.id}`} className="hover:underline">{t.id}</Link>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{t.date}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      {t.description}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">
                      ${t.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={txnStatusVariant(t.status)} size="sm">{t.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/payments/${t.id}`} className="font-bold text-brand-500 hover:underline">
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
