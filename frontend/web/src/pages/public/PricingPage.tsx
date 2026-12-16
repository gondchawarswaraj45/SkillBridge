import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, CreditCard, DollarSign, ShieldCheck, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePlatform } from '@/context/PlatformContext';

export const PricingPage: React.FC = () => {
  const { platformSettings } = usePlatform();
  const [sampleContract, setSampleContract] = useState(5000);

  const freelancerFeeAmount = Math.round((sampleContract * platformSettings.freelancerFeePercent) / 100);
  const clientFeeAmount = Math.round((sampleContract * platformSettings.clientFeePercent) / 100);
  const freelancerNet = sampleContract - freelancerFeeAmount;
  const clientTotal = sampleContract + clientFeeAmount;

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <BackButton />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="primary" size="md">Transparent Escrow Pricing</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Simple, Configurable Platform Fees
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Free account creation and AI scoping. Service fees apply solely upon funded milestone escrow transactions
            and are centrally configurable in platform settings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Freelancer Fees */}
          <Card className="p-7 space-y-5 border-t-4 border-t-brand-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-brand-500" />
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Freelancer Fees</h2>
              </div>
              <Badge variant="primary" size="md">{platformSettings.freelancerFeePercent}% Service Fee</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Free profile creation, portfolio hosting, unlimited proposal drafts, and AI Resume/Proposal tools.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{platformSettings.freelancerFeePercent}% flat fee deducted on released milestone payouts</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Protected milestone escrow guarantees payment once deliverables are approved</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Downloadable earnings invoices and multi-method withdrawals</span>
              </li>
            </ul>
            <Link to="/register?role=freelancer" className="block pt-2">
              <Button variant="primary" className="w-full">Start Working Free</Button>
            </Link>
          </Card>

          {/* Client Fees */}
          <Card className="p-7 space-y-5 border-t-4 border-t-accent-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <DollarSign className="w-5 h-5 text-accent-500" />
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Client Fees</h2>
              </div>
              <Badge variant="secondary" size="md">{platformSettings.clientFeePercent}% Processing Fee</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Post unlimited project briefs, compare shortlisted candidates, and invite specialists with zero listing cost.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{platformSettings.clientFeePercent}% marketplace fee applied when funding milestones</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Includes AI Project Description Generator &amp; Talent Match explanations</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Full dispute arbitration &amp; refundable unstarted escrow balance</span>
              </li>
            </ul>
            <Link to="/register?role=client" className="block pt-2">
              <Button variant="secondary" className="w-full">Start Hiring Talent</Button>
            </Link>
          </Card>
        </div>

        {/* Live Fee Calculator */}
        <Card className="p-7 space-y-5">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-brand-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Interactive Escrow Fee Estimator</h2>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600 dark:text-slate-300">Sample Milestone Contract Value</span>
              <span className="text-brand-600 dark:text-brand-400 text-base font-extrabold">
                ${sampleContract.toLocaleString()} USD
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={25000}
              step={250}
              value={sampleContract}
              onChange={(e) => setSampleContract(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">Client Escrow Funding Total</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                ${clientTotal.toLocaleString()} USD
              </p>
              <p className="text-[11px] text-slate-400">Includes {platformSettings.clientFeePercent}% (${clientFeeAmount}) fee</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">Freelancer Net Payout</p>
              <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                ${freelancerNet.toLocaleString()} USD
              </p>
              <p className="text-[11px] text-slate-400">After {platformSettings.freelancerFeePercent}% (${freelancerFeeAmount}) fee</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">Escrow Release Policy</p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">100% Milestone-Gated</p>
              <p className="text-[11px] text-slate-400">Only released upon deliverable approval</p>
            </div>
          </div>
        </Card>

        {/* Transaction Charges & Payment Policies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-500" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Transaction Charges</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Bank ACH / UPI transfers carry zero additional SkillBridge surcharge. International wire withdrawals and
              instant debit payouts display exact settlement costs before confirmation inside Wallet &amp; Payouts.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Payment Policies</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              All contracts prohibit off-platform solicitation. Funds locked in milestone escrow remain isolated until
              approved or resolved via governance mediation. See{' '}
              <Link to="/payment-policy" className="text-brand-600 dark:text-brand-400 font-bold hover:underline">
                Payment Policy
              </Link>{' '}
              and{' '}
              <Link to="/refund-policy" className="text-brand-600 dark:text-brand-400 font-bold hover:underline">
                Refund Policy
              </Link>
              .
            </p>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
};
