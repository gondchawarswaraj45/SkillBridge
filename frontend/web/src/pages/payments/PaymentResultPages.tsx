import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';

export const PaymentSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { transactions, currentUser } = useApp();

  const txnId = searchParams.get('txn');
  const contractId = searchParams.get('contractId') || '1';
  const txn = transactions.find((t) => t.id === txnId) || transactions[0];

  const handleDownloadReceipt = () => {
    const receipt = [
      `SKILLBRIDGE OFFICIAL ESCROW RECEIPT`,
      `Transaction ID : ${txn?.id || txnId || 'TXN-CONFIRMED'}`,
      `Invoice Ref    : ${txn?.invoiceNumber || 'INV-2026-ESCROW'}`,
      `Date           : ${txn?.date || 'Today'}`,
      `Description    : ${txn?.description || 'Milestone Escrow Funding'}`,
      `Method         : ${txn?.paymentMethod || 'Primary Method'}`,
      `Principal      : $${txn?.amount?.toLocaleString() || '0'} USD`,
      `Platform Fee   : $${txn?.fee?.toLocaleString() || '0'} USD`,
      `Status         : ${txn?.status || 'LOCKED'}`,
    ].join('\n');
    triggerTextDownload(`SkillBridge_Receipt_${txn?.id || 'Escrow'}.txt`, receipt);
  };

  const role = currentUser.role.toLowerCase() as 'client' | 'freelancer' | 'admin';
  const projectHref =
    role === 'client' ? `/client/projects/${contractId}/workspace` : `/workspace/${contractId}`;

  return (
    <DashboardLayout role={role}>
      <div className="max-w-2xl mx-auto space-y-6">
        <BackButton />
        <Card className="p-8 sm:p-10 text-center space-y-6 border-t-4 border-t-emerald-500">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="success" size="md">Payment Successful · Escrow Locked</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Escrow Deposit Confirmed!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Transaction Reference: <span className="font-mono font-bold">{txn?.id || txnId}</span>
            </p>
          </div>

          {txn && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Project</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {txn.projectTitle || txn.description}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Escrow Deposit</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  ${txn.amount.toLocaleString()} USD
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Service Fee</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  ${txn.fee.toLocaleString()} USD
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Method</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {txn.paymentMethod || 'Verified Method'}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="outline" onClick={handleDownloadReceipt} className="gap-1.5">
              <Download className="w-4 h-4" /> Download Receipt
            </Button>
            <Link to={projectHref}>
              <Button variant="primary" className="gap-1.5">
                View Project Workspace <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export const PaymentFailurePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const txnId = searchParams.get('txn') || 'TXN-DECLINED';
  const milestoneId = searchParams.get('milestoneId') || '1';
  const contractId = searchParams.get('contractId') || '1';

  return (
    <DashboardLayout role="client">
      <div className="max-w-2xl mx-auto space-y-6">
        <BackButton />
        <Card className="p-8 sm:p-10 text-center space-y-6 border-t-4 border-t-rose-500">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="danger" size="md">Gateway Declined · Escrow Not Charged</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Payment Authorization Failed
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Reference <span className="font-mono font-bold">{txnId}</span> could not be authorized by the simulated payment processor. Your account has not been charged.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/client/payments/fund/${milestoneId}?contractId=${contractId}`}>
              <Button variant="primary" className="gap-1.5">
                <RefreshCw className="w-4 h-4" /> Retry Payment
              </Button>
            </Link>
            <Link to="/settings/payment-methods">
              <Button variant="outline">Switch Payment Method</Button>
            </Link>
            <Link to="/client/support">
              <Button variant="ghost" className="gap-1.5">
                <HelpCircle className="w-4 h-4" /> Contact Support
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
