import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  DollarSign,
  History,
  Landmark,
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
import { useApp } from '@/context/AppContext';

export const FreelancerWalletPage: React.FC = () => {
  const { currentUser, transactions, paymentMethods } = useApp();

  const withdrawnTotal = transactions
    .filter((t) => t.type === 'WITHDRAWAL')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalEarnings = currentUser.balance + withdrawnTotal;
  const primaryMethod = paymentMethods.find((p) => p.isDefault) || paymentMethods[0];

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Wallet className="w-6 h-6 text-brand-500" /> Freelancer Wallet
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Manage settled earnings, pending escrow balances, and instant bank withdrawal destinations.
            </p>
          </div>
          <Link to="/freelancer/withdraw">
            <Button variant="primary" size="sm" className="gap-1.5 shrink-0">
              <ArrowUpRight className="w-4 h-4" /> Withdraw Funds
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Lifetime Earnings"
            value={`$${totalEarnings.toLocaleString()}`}
            icon={<DollarSign className="w-5 h-5" />}
            iconBgColor="bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400"
          />
          <StatCard
            title="Available Balance"
            value={`$${currentUser.balance.toLocaleString()}`}
            icon={<Wallet className="w-5 h-5" />}
            iconBgColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
          />
          <StatCard
            title="Pending Escrow"
            value={`$${currentUser.escrowLocked.toLocaleString()}`}
            icon={<ShieldCheck className="w-5 h-5" />}
            iconBgColor="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
          />
          <StatCard
            title="Withdrawn Amount"
            value={`$${withdrawnTotal.toLocaleString()}`}
            icon={<History className="w-5 h-5" />}
            iconBgColor="bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Landmark className="w-5 h-5 text-brand-500" /> Default Payout Destination
              </h2>
              <Link to="/settings/payment-methods">
                <Button variant="outline" size="sm">Manage Methods</Button>
              </Link>
            </div>

            {primaryMethod ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {primaryMethod.label}
                    </p>
                    <Badge variant="success" size="sm">Default</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {primaryMethod.holderName} · <span className="font-mono">{primaryMethod.maskedIdentifier}</span>
                  </p>
                </div>
                <Link to="/freelancer/withdraw">
                  <Button variant="primary" size="sm">Initiate Transfer →</Button>
                </Link>
              </div>
            ) : null}
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Wallet Navigation</h2>
            <Link to="/freelancer/withdraw" className="block">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:border-brand-400 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" /> Withdraw Funds
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
            <Link to="/freelancer/withdrawals" className="block">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:border-brand-400 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2">
                  <History className="w-4 h-4 text-brand-500" /> Withdrawal History
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
            <Link to="/freelancer/transactions" className="block">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:border-brand-400 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-accent-500" /> Transaction History
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
            <Link to="/settings/payment-methods" className="block">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:border-brand-400 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-500" /> Payment Settings
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
