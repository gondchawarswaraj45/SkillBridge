import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, DollarSign, ExternalLink, MessageSquare, Sparkles, Star, X } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { proposalStatusBadge } from '@/components/marketplace/ProposalCard';

export const ClientProposalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { proposals, freelancers, markProposalViewed, updateProposalStatus } = useApp();

  const proposal = proposals.find((p) => p.id === id) || proposals[0];
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoMessage, setInfoMessage] = useState(
    'Could you clarify your milestone delivery cadence and API testing approach?'
  );

  useEffect(() => {
    if (proposal && !proposal.clientViewed) {
      markProposalViewed(proposal.id);
    }
  }, [proposal, markProposalViewed]);

  if (!proposal) {
    return (
      <DashboardLayout role="client">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Proposal Not Found</p>
          <Link to="/client/proposals">
            <Button>Back to Proposals</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const talent = freelancers.find((f) => f.name.toLowerCase() === proposal.freelancerName.toLowerCase()) || freelancers[0];
  const badge = proposalStatusBadge(proposal.status, proposal.clientViewed);

  const handleRequestInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateProposalStatus(proposal.id, 'SHORTLISTED', infoMessage);
    setInfoOpen(false);
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-5xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="flex items-center gap-4">
              <Avatar name={proposal.freelancerName} size="xl" status="online" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {proposal.freelancerName}
                  </h1>
                  <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                </div>
                <p className="text-sm font-bold text-brand-600 dark:text-brand-400">
                  Applying for: {proposal.jobTitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-amber-500 inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {talent?.rating.toFixed(2)} ({talent?.reviewsCount} reviews)
                  </span>
                  <span>· {talent?.experienceYears || 5} yrs exp</span>
                  <span>· Submitted {proposal.submittedAt}</span>
                </div>
              </div>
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
                <h2 className="text-xs font-extrabold uppercase text-slate-500">Cover Letter &amp; Execution Pitch</h2>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {proposal.coverLetter}
                </div>
              </div>

              {talent && (
                <div className="space-y-2">
                  <h2 className="text-xs font-extrabold uppercase text-slate-500">Verified Candidate Portfolio</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {talent.portfolio.map((item) => (
                      <div
                        key={item.title}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900 dark:text-white">{item.title}</span>
                          <a href={item.url} target="_blank" rel="noreferrer" className="text-brand-500">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400">{item.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 space-y-2 text-xs">
                <p className="font-extrabold text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> AI Compatibility Analysis ({talent?.matchScore || 94}%)
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Strong technical stack alignment ({talent?.skills.slice(0, 4).join(', ')}) and rate consistency with
                  your brief budget.
                </p>
              </div>

              <div className="space-y-2.5">
                {proposal.status !== 'ACCEPTED' && (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => navigate(`/client/hire/${proposal.id}`)}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Accept Proposal &amp; Hire
                  </Button>
                )}
                {proposal.status === 'SUBMITTED' && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => updateProposalStatus(proposal.id, 'SHORTLISTED')}
                  >
                    Shortlist Candidate
                  </Button>
                )}
                <Button variant="outline" className="w-full" onClick={() => setInfoOpen(true)}>
                  Request More Information
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/client/messages')}>
                  <MessageSquare className="w-4 h-4" /> Send Message
                </Button>
                {proposal.status !== 'REJECTED' && proposal.status !== 'ACCEPTED' && (
                  <Button
                    variant="danger"
                    className="w-full"
                    onClick={() => updateProposalStatus(proposal.id, 'REJECTED')}
                  >
                    <X className="w-4 h-4" /> Reject Proposal
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={`Request Details from ${proposal.freelancerName}`}
      >
        <form onSubmit={handleRequestInfo} className="space-y-4">
          <textarea
            rows={4}
            value={infoMessage}
            onChange={(e) => setInfoMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setInfoOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Send Question &amp; Shortlist</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
