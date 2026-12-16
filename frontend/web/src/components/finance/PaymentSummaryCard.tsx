import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface PaymentSummaryCardProps {
  title?: string;
  subtotal: number;
  feePercent: number;
  feeAmount: number;
  totalLabel?: string;
  totalAmount: number;
  mode?: 'client_checkout' | 'freelancer_payout';
  footer?: React.ReactNode;
}

export const PaymentSummaryCard: React.FC<PaymentSummaryCardProps> = ({
  title = 'Escrow Transaction Breakdown',
  subtotal,
  feePercent,
  feeAmount,
  totalLabel = 'Total Authorized Charge',
  totalAmount,
  mode = 'client_checkout',
  footer,
}) => {
  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
        <Badge variant="success" size="sm">
          <ShieldCheck className="w-3 h-3 mr-1" /> Protected
        </Badge>
      </div>

      <div className="space-y-2.5 text-xs border-t border-b border-slate-100 dark:border-slate-800 py-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {mode === 'client_checkout' ? 'Milestone Escrow Deposit' : 'Gross Milestone Release'}
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            ${subtotal.toLocaleString()} USD
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            Platform Service Fee ({feePercent}%)
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {mode === 'client_checkout' ? '+' : '-'}${feeAmount.toLocaleString()} USD
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-extrabold text-slate-900 dark:text-white">{totalLabel}</span>
        <span className="text-xl font-extrabold text-brand-600 dark:text-brand-400">
          ${totalAmount.toLocaleString()} USD
        </span>
      </div>

      <p className="text-[11px] text-slate-400 leading-relaxed">
        Funds remain custodied in SkillBridge Escrow and only release upon verified milestone deliverable approval.
      </p>

      {footer}
    </Card>
  );
};
