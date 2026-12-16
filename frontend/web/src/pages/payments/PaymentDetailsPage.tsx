import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CreditCard,
  Download,
  FileText,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { txnStatusVariant } from '@/pages/payments/PaymentDashboardPage';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';

export const PaymentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { transactions, currentUser } = useApp();

  const txn = transactions.find((t) => t.id === id) || transactions[0];
  const role = currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin';

  if (!txn) {
    return (
      <DashboardLayout role={role}>
        <Card className="p-8 text-center">Transaction not found.</Card>
      </DashboardLayout>
    );
  }

  const handleDownload = () => {
    triggerTextDownload(
      `SkillBridge_Transaction_${txn.id}.txt`,
      [
        `SKILLBRIDGE TRANSACTION STATEMENT`,
        `Transaction ID : ${txn.id}`,
        `Invoice Ref    : ${txn.invoiceNumber || 'N/A'}`,
        `Date           : ${txn.date}`,
        `Project        : ${txn.projectTitle || txn.description}`,
        `Milestone      : ${txn.milestoneTitle || 'N/A'}`,
        `Party          : ${txn.party}`,
        `Method         : ${txn.paymentMethod || 'SkillBridge Escrow'}`,
        `Amount         : $${txn.amount.toLocaleString()} USD`,
        `Platform Fee   : $${txn.fee.toLocaleString()} USD`,
        `Type           : ${txn.type}`,
        `Status         : ${txn.status}`,
      ].join('\n')
    );
  };

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {txn.id}
                </span>
                <Badge variant={txnStatusVariant(txn.status)} size="sm">{txn.status}</Badge>
                <Badge variant="outline" size="sm">{txn.type.replace('_', ' ')}</Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {txn.description}
              </h1>
              <p className="text-xs text-slate-500">Processed on {txn.date}</p>
            </div>

            <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5 shrink-0">
              <Download className="w-4 h-4" /> Download Receipt
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-slate-400">Project Reference</span>
              <p className="font-extrabold text-slate-900 dark:text-white">
                {txn.projectTitle || 'Platform Ledger Entry'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-slate-400">Milestone / Phase</span>
              <p className="font-extrabold text-slate-900 dark:text-white">
                {txn.milestoneTitle
                  ? `#${txn.milestoneNum}: ${txn.milestoneTitle}`
                  : 'Standard Settlement'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-slate-400 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-brand-500" /> Payment Method
              </span>
              <p className="font-extrabold text-slate-900 dark:text-white">
                {txn.paymentMethod || 'SkillBridge Escrow Account'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-slate-400 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-emerald-500" /> Invoice Reference
              </span>
              <p className="font-extrabold text-slate-900 dark:text-white">
                {txn.invoiceNumber || `INV-${txn.id}`}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Counterparty Flow</span>
              <span className="font-bold text-slate-900 dark:text-white">{txn.party}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Gross Amount</span>
              <span className="font-extrabold text-slate-900 dark:text-white">
                ${txn.amount.toLocaleString()} USD
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Platform Fee</span>
              <span className="font-bold text-slate-700 dark:text-slate-300">
                ${txn.fee.toLocaleString()} USD
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm">
              <span className="font-extrabold text-slate-900 dark:text-white">Net Total</span>
              <span className="font-extrabold text-brand-600 dark:text-brand-400">
                ${(txn.amount + (txn.type === 'ESCROW_DEPOSIT' ? txn.fee : -txn.fee)).toLocaleString()} USD
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" /> Immutable Audit Entry Verified
            </span>
            <div className="flex gap-2">
              {txn.status === 'FAILED' && (
                <Link
                  to={`/client/payments/fund/${txn.milestoneNum || 1}?contractId=${txn.contractId || 1}`}
                >
                  <Button variant="primary" size="sm" className="gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Payment
                  </Button>
                </Link>
              )}
              <Link to="/payments/invoices">
                <Button variant="outline" size="sm">View All Invoices</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
