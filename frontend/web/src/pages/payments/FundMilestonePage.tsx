import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PaymentSummaryCard } from '@/components/finance/PaymentSummaryCard';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { cn } from '@/utils/cn';

export const FundMilestonePage: React.FC = () => {
  const { milestoneId } = useParams<{ milestoneId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { contracts, milestones, paymentMethods, processMilestonePayment } = useApp();
  const { platformSettings } = usePlatform();

  const queryContractId = Number(searchParams.get('contractId')) || undefined;

  const targetMilestone =
    milestones.find(
      (m) =>
        (String(m.num) === milestoneId || m.id === milestoneId) &&
        (queryContractId === undefined || (m.contractId ?? 1) === queryContractId)
    ) ||
    milestones.find((m) => m.status === 'PENDING' || m.status === 'UPCOMING') ||
    milestones[0];

  const contractId = targetMilestone?.contractId ?? queryContractId ?? contracts[0]?.id ?? 1;
  const contract = contracts.find((c) => c.id === contractId) || contracts[0];

  const defaultPm = paymentMethods.find((p) => p.isDefault) || paymentMethods[0];
  const [selectedPmId, setSelectedPmId] = useState(defaultPm?.id || '');
  const [simulateSuccess, setSimulateSuccess] = useState(true);

  if (!targetMilestone) {
    return (
      <DashboardLayout role="client">
        <Card className="p-8 text-center">Milestone not found.</Card>
      </DashboardLayout>
    );
  }

  const feePercent = platformSettings.clientFeePercent;
  const feeAmount = Math.round((targetMilestone.amount * feePercent) / 100);
  const totalCharge = targetMilestone.amount + feeAmount;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = paymentMethods.find((p) => p.id === selectedPmId) || defaultPm;
    const methodLabel = chosen ? `${chosen.label} (${chosen.maskedIdentifier})` : 'Corporate Card';

    const result = processMilestonePayment({
      milestoneNum: targetMilestone.num,
      contractId,
      amount: targetMilestone.amount,
      fee: feeAmount,
      paymentMethodLabel: methodLabel,
      simulateSuccess,
    });

    if (result.success) {
      navigate(
        `/payments/success?txn=${result.transactionId}&contractId=${result.contractId}&milestone=${targetMilestone.num}`
      );
    } else {
      navigate(
        `/payments/failure?txn=${result.transactionId}&milestoneId=${targetMilestone.num}&contractId=${result.contractId}`
      );
    }
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Fund Milestone Escrow
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Securely deposit funds into escrow before specialist execution begins on Contract #{contract?.id}.
          </p>
        </div>

        <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="primary" size="sm">Milestone #{targetMilestone.num}</Badge>
                <span className="text-xs text-slate-400">{targetMilestone.date}</span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {targetMilestone.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Project: <span className="font-bold">{contract?.title}</span> · Specialist:{' '}
                <span className="font-bold">{contract?.freelancerName}</span>
              </p>
              {targetMilestone.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{targetMilestone.description}</p>
              )}
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-500" /> Select Payment Method
                </h3>
                <Link to="/settings/payment-methods" className="text-xs font-bold text-brand-500 hover:underline">
                  Manage Methods →
                </Link>
              </div>

              <div className="space-y-2.5">
                {paymentMethods.map((pm) => {
                  const selected = pm.id === selectedPmId;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedPmId(pm.id)}
                      className={cn(
                        'w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-colors',
                        selected
                          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      )}
                    >
                      <div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">{pm.label}</p>
                        <p className="text-xs text-slate-500">
                          {pm.holderName} · <span className="font-mono">{pm.maskedIdentifier}</span>
                        </p>
                      </div>
                      <Badge variant={pm.isDefault ? 'success' : 'neutral'} size="sm">
                        {pm.isDefault ? 'Default' : pm.kind}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Gateway Checkout Simulation Mode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verify both successful escrow locking and declined card retry workflows safely.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSimulateSuccess(true)}
                  className={cn(
                    'p-3.5 rounded-xl border-2 text-left text-xs transition-colors flex items-center gap-2',
                    simulateSuccess
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  )}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Simulate Success (Approved)
                </button>
                <button
                  type="button"
                  onClick={() => setSimulateSuccess(false)}
                  className={cn(
                    'p-3.5 rounded-xl border-2 text-left text-xs transition-colors flex items-center gap-2',
                    !simulateSuccess
                      ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  )}
                >
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  Simulate Failure (Decline Test)
                </button>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <PaymentSummaryCard
              subtotal={targetMilestone.amount}
              feePercent={feePercent}
              feeAmount={feeAmount}
              totalAmount={totalCharge}
              footer={
                <div className="space-y-2.5 pt-2">
                  <Button type="submit" variant="primary" className="w-full gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Confirm Payment (${totalCharge.toLocaleString()})
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate(-1)} className="w-full">
                    Cancel Checkout
                  </Button>
                </div>
              }
            />
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};
