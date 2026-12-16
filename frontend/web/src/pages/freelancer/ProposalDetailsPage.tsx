import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, DollarSign, MessageSquare, Undo2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { proposalStatusBadge } from '@/components/marketplace/ProposalCard';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';

export const ProposalDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { proposals, jobs, contracts, updateProposalStatus } = useApp();
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const proposal = proposals.find((p) => p.id === id) || proposals[0];

  if (!proposal) {
    return (
      <DashboardLayout role="freelancer">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Proposal Not Found</p>
          <Link to="/freelancer/proposals">
            <Button>Back to My Proposals</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const job = jobs.find((j) => j.id === proposal.jobId);
  const matchingContract = contracts.find((c) => c.title === proposal.jobTitle) || contracts[0];
  const badge = proposalStatusBadge(proposal.status, proposal.clientViewed);

  const historyItems = [
    { event: 'Proposal submitted to client portal', date: proposal.submittedAt },
    ...(proposal.clientViewed || proposal.status !== 'SUBMITTED'
      ? [{ event: `${proposal.clientName} reviewed proposal & portfolio`, date: proposal.updatedAt || proposal.submittedAt }]
      : []),
    ...(proposal.status === 'SHORTLISTED'
      ? [{ event: 'Moved to Shortlisted candidates · Chat channel enabled', date: 'Recent' }]
      : []),
    ...(proposal.status === 'ACCEPTED'
      ? [{ event: 'Accepted by Client & Escrow Contract created', date: 'Recent' }]
      : []),
  ];

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-5xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-slate-400">{proposal.id}</span>
                <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{proposal.jobTitle}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Client: <span className="font-bold">{proposal.clientName}</span> · Submitted {proposal.submittedAt}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400 flex items-center sm:justify-end gap-1">
                <DollarSign className="w-5 h-5" /> {proposal.proposedBudget.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400 flex items-center sm:justify-end gap-1">
                <Clock className="w-3.5 h-3.5" /> {proposal.duration}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-5">
              <div className="space-y-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Submitted Cover Letter
                </h2>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {proposal.coverLetter}
                </div>
              </div>

              {proposal.milestonesPlan && proposal.milestonesPlan.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Proposed Milestone Breakdown
                  </h2>
                  <div className="space-y-2">
                    {proposal.milestonesPlan.map((ms) => (
                      <div
                        key={ms.title}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-slate-900 dark:text-white">{ms.title} ({ms.duration})</span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          ${ms.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Client Response &amp; Status History
                </h2>
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                  {proposal.clientResponse && (
                    <p className="font-semibold text-brand-600 dark:text-brand-400">
                      Client Note: &ldquo;{proposal.clientResponse}&rdquo;
                    </p>
                  )}
                  {historyItems.map((h) => (
                    <div key={h.event} className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {h.event}
                      </span>
                      <span className="text-slate-400">{h.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              {job && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <p className="font-extrabold text-slate-900 dark:text-white">Original Brief Summary</p>
                  <p className="text-slate-500 dark:text-slate-400">{job.category} · {job.budget}</p>
                  <p className="text-slate-600 dark:text-slate-300 line-clamp-3">{job.description}</p>
                  <Link to={`/freelancer/jobs/${job.id}`} className="inline-block font-bold text-brand-500 hover:underline pt-1">
                    Open Original Brief →
                  </Link>
                </div>
              )}

              <div className="space-y-2">
                {proposal.status === 'SHORTLISTED' && (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => updateProposalStatus(proposal.id, 'ACCEPTED')}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Accept Revised Offer
                  </Button>
                )}
                {proposal.status === 'ACCEPTED' && matchingContract && (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => navigate(`/workspace/${matchingContract.id}`)}
                  >
                    View Contract Workspace
                  </Button>
                )}
                {(proposal.status === 'SHORTLISTED' || proposal.status === 'ACCEPTED') && (
                  <Button variant="outline" className="w-full" onClick={() => navigate('/freelancer/messages')}>
                    <MessageSquare className="w-4 h-4" /> Open Chat
                  </Button>
                )}
                {(proposal.status === 'SUBMITTED' || proposal.status === 'SHORTLISTED') && (
                  <Button variant="danger" className="w-full" onClick={() => setConfirmWithdraw(true)}>
                    <Undo2 className="w-4 h-4" /> Withdraw Proposal
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmWithdraw}
        title="Withdraw This Proposal?"
        description="Withdrawing cannot be undone. Proceed to cancel your active bid?"
        confirmLabel="Withdraw"
        variant="danger"
        onClose={() => setConfirmWithdraw(false)}
        onConfirm={() => {
          updateProposalStatus(proposal.id, 'WITHDRAWN');
          setConfirmWithdraw(false);
        }}
      />
    </DashboardLayout>
  );
};
