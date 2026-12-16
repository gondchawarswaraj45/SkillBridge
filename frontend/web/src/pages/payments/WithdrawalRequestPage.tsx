import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowUpRight, DollarSign, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { zodFormResolver } from '@/utils/zodResolver';
import { withdrawalSchema, type WithdrawalFormData } from '@skillbridge/shared';

export const WithdrawalRequestPage: React.FC = () => {
  const { currentUser, paymentMethods, requestWithdrawal } = useApp();
  const navigate = useNavigate();

  const defaultPm = paymentMethods.find((p) => p.isDefault) || paymentMethods[0];
  const initialMethod = defaultPm
    ? `${defaultPm.label} (${defaultPm.maskedIdentifier})`
    : 'Direct Bank Transfer (****4821)';

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<WithdrawalFormData>({
    resolver: zodFormResolver(withdrawalSchema),
    defaultValues: {
      amount: Math.min(1500, currentUser.balance),
      selectedMethod: initialMethod,
      notes: 'Standard instant payout transfer',
    },
  });

  const onSubmit = (data: WithdrawalFormData) => {
    if (data.amount > currentUser.balance) {
      setError('amount', {
        type: 'manual',
        message: `Amount exceeds your available balance ($${currentUser.balance.toLocaleString()})`,
      });
      return;
    }
    const txnId = requestWithdrawal(data.amount, data.selectedMethod);
    if (txnId) {
      navigate('/freelancer/withdrawals');
    }
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Request Payout Withdrawal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Transfer settled earnings from your SkillBridge Wallet directly to your verified bank account or payout destination.
          </p>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" /> Available Balance for Withdrawal:
            </span>
            <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              ${currentUser.balance.toLocaleString()} USD
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div className="space-y-2">
              <Input
                label="Withdrawal Amount ($ USD)"
                type="number"
                min="10"
                max={currentUser.balance}
                error={errors.amount?.message}
                {...register('amount', { valueAsNumber: true })}
              />
              <div className="flex flex-wrap gap-2">
                {[500, 1000, 2500].map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={preset > currentUser.balance}
                    onClick={() => setValue('amount', preset, { shouldValidate: true })}
                  >
                    ${preset.toLocaleString()}
                  </Button>
                ))}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setValue('amount', currentUser.balance, { shouldValidate: true })}
                >
                  Max (${currentUser.balance.toLocaleString()})
                </Button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Payout Method &amp; Account
                </label>
                <Link to="/settings/payment-methods" className="text-xs font-bold text-brand-500 hover:underline">
                  Add / Edit Methods →
                </Link>
              </div>
              <select
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                {...register('selectedMethod')}
              >
                {paymentMethods.map((pm) => {
                  const val = `${pm.label} (${pm.maskedIdentifier})`;
                  return (
                    <option key={pm.id} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
              {errors.selectedMethod && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">
                  {errors.selectedMethod.message}
                </p>
              )}
            </div>

            <Input
              label="Transfer Reference Note (Optional)"
              error={errors.notes?.message}
              {...register('notes')}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Zero withdrawal processing fee
              </span>
              <div className="flex gap-2.5">
                <Link to="/freelancer/wallet">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" variant="primary" className="gap-1.5">
                  <ArrowUpRight className="w-4 h-4" /> Submit Withdrawal Request
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
