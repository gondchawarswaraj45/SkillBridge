import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, History } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { txnStatusVariant } from '@/pages/payments/PaymentDashboardPage';

export const WithdrawalHistoryPage: React.FC = () => {
  const { transactions } = useApp();
  const withdrawals = transactions.filter((t) => t.type === 'WITHDRAWAL');

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <History className="w-6 h-6 text-brand-500" /> Withdrawal History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Track every payout request submitted to your verified bank and wallet destinations.
            </p>
          </div>
          <Link to="/freelancer/withdraw">
            <Button variant="primary" size="sm" className="gap-1.5 shrink-0">
              <ArrowUpRight className="w-4 h-4" /> New Withdrawal
            </Button>
          </Link>
        </div>

        {withdrawals.length === 0 ? (
          <EmptyState
            icon={<History className="w-6 h-6" />}
            title="No withdrawal records yet"
            description="Submit a payout request from your Freelancer Wallet to see your transfer history."
          />
        ) : (
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold">
                  <tr>
                    <th className="px-6 py-3">Transaction Ref</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Payout Method</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                        <Link to={`/payments/${w.id}`} className="hover:underline">
                          {w.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{w.date}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                        {w.paymentMethod || w.description}
                      </td>
                      <td className="px-6 py-4 font-extrabold text-emerald-600 dark:text-emerald-400">
                        ${w.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={txnStatusVariant(w.status)} size="sm">{w.status}</Badge>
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
