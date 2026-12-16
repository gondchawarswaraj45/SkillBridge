import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Edit3, ShieldCheck, X } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';

export const HireFreelancerPage: React.FC = () => {
  const { proposalId } = useParams<{ proposalId: string }>();
  const navigate = useNavigate();
  const { proposals, freelancers, jobs } = useApp();

  const matchingProposal = proposals.find((p) => p.id === proposalId);
  const matchingFreelancer =
    freelancers.find((f) =>
      matchingProposal
        ? f.name.toLowerCase() === matchingProposal.freelancerName.toLowerCase()
        : String(f.id) === proposalId
    ) || freelancers[0];

  const [editingTerms, setEditingTerms] = useState(false);
  const [amount, setAmount] = useState(
    String(matchingProposal?.proposedBudget || (matchingFreelancer ? matchingFreelancer.rate * 40 : 4800))
  );
  const [projectTitle, setProjectTitle] = useState(
    matchingProposal?.jobTitle || jobs[0]?.title || 'Enterprise Platform Contract'
  );
  const [termsText, setTermsText] = useState(
    'Work delivered across funded SkillBridge escrow milestones with IP transfer upon milestone completion and 7-day UAT review.'
  );

  const numericTotal = Number(amount) || 4800;
  const milestonePreview = matchingProposal?.milestonesPlan?.length
    ? matchingProposal.milestonesPlan
    : [
        { title: 'Milestone 1: Architecture & Kickoff', amount: Math.round(numericTotal * 0.3), duration: 'Week 1' },
        { title: 'Milestone 2: Core Engineering & Integration', amount: Math.round(numericTotal * 0.45), duration: 'Weeks 2-3' },
        { title: 'Milestone 3: QA Acceptance & Final Launch', amount: Math.round(numericTotal * 0.25), duration: 'Week 4' },
      ];

  const proceedToContract = () => {
    navigate('/client/contracts/create', {
      state: {
        proposalId: matchingProposal?.id,
        freelancerId: String(matchingFreelancer?.id || '101'),
        freelancerName: matchingProposal?.freelancerName || matchingFreelancer?.name,
        contractTitle: projectTitle,
        totalBudget: numericTotal,
        terms: termsText,
        milestones: milestonePreview,
      },
    });
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex items-center gap-4">
              <Avatar
                name={matchingProposal?.freelancerName || matchingFreelancer?.name || 'Specialist'}
                size="xl"
                status="online"
              />
              <div>
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Hiring Confirmation
                </Badge>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  Hire {matchingProposal?.freelancerName || matchingFreelancer?.name}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">{projectTitle}</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-400 block">Agreed Total</span>
              <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">
                ${numericTotal.toLocaleString()} USD
              </p>
            </div>
          </div>

          {editingTerms ? (
            <div className="space-y-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <Input label="Project / Contract Title" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} />
              <Input label="Agreed Total ($ USD)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Contract Terms</label>
                <textarea
                  rows={3}
                  value={termsText}
                  onChange={(e) => setTermsText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end">
                <Button size="sm" onClick={() => setEditingTerms(false)}>Save Terms</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-xs sm:text-sm space-y-1">
                <p className="font-extrabold text-slate-900 dark:text-white">Contract Terms &amp; Escrow Summary</p>
                <p className="text-slate-600 dark:text-slate-300">{termsText}</p>
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-extrabold uppercase text-slate-500">Planned Milestone Structure</h2>
                {milestonePreview.map((ms) => (
                  <div
                    key={ms.title}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {ms.title} ({ms.duration})
                    </span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      ${ms.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <X className="w-4 h-4" /> Cancel
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditingTerms((v) => !v)}>
                <Edit3 className="w-4 h-4" /> Edit Terms
              </Button>
              <Button variant="primary" size="lg" onClick={proceedToContract}>
                Confirm Hiring &amp; Create Contract →
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
