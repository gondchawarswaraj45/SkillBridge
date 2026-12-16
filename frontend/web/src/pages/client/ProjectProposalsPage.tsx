import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock, DollarSign, MessageSquare, Sparkles, Star, Users } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { proposalStatusBadge } from '@/components/marketplace/ProposalCard';

export const ProjectProposalsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { jobs, proposals, freelancers, updateProposalStatus } = useApp();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];
  const projectProposals = proposals.filter((p) => p.jobId === job?.id);

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Proposals for &ldquo;{job?.title || 'Project'}&rdquo;
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare applicant pricing, estimated timelines, and AI compatibility before awarding the contract.
            </p>
          </div>
          <Link to="/client/proposals">
            <Button variant="outline" size="sm">View All Proposals</Button>
          </Link>
        </div>

        {projectProposals.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No proposals received for this listing yet"
            description="Invite qualified engineers from the Find Freelancers directory to accelerate responses."
            actionLabel="Invite Freelancers"
            onAction={() => navigate('/client/freelancers')}
          />
        ) : (
          <div className="space-y-4">
            {projectProposals.map((p) => {
              const talent = freelancers.find((f) => f.name.toLowerCase() === p.freelancerName.toLowerCase()) || freelancers[0];
              const badge = proposalStatusBadge(p.status, p.clientViewed);

              return (
                <Card key={p.id} className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={p.freelancerName} size="md" status="online" />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {p.freelancerName}
                          </h2>
                          <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                          <Badge variant="success" size="sm">
                            <Sparkles className="w-3 h-3 mr-1" /> {talent?.matchScore || 92}% Match
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                          {talent?.title || 'Engineering Specialist'}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-500" /> {talent?.rating.toFixed(1) || '4.9'}
                          </span>
                          <span>· {p.submittedAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400 flex items-center sm:justify-end gap-1">
                        <DollarSign className="w-4 h-4" /> {p.proposedBudget.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center sm:justify-end gap-1">
                        <Clock className="w-3.5 h-3.5" /> {p.duration}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl leading-relaxed">
                    {p.coverLetter}
                  </p>

                  {talent && (
                    <div className="flex flex-wrap gap-1.5">
                      {talent.skills.slice(0, 5).map((s) => (
                        <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/client/proposals/${p.id}`)}>
                        View Proposal
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => navigate('/client/messages')}>
                        <MessageSquare className="w-3.5 h-3.5" /> Message Freelancer
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.status === 'SUBMITTED' && (
                        <Button variant="outline" size="sm" onClick={() => updateProposalStatus(p.id, 'SHORTLISTED')}>
                          Shortlist
                        </Button>
                      )}
                      {p.status !== 'REJECTED' && p.status !== 'ACCEPTED' && (
                        <Button variant="danger" size="sm" onClick={() => updateProposalStatus(p.id, 'REJECTED')}>
                          Reject
                        </Button>
                      )}
                      {p.status !== 'ACCEPTED' && (
                        <Button variant="primary" size="sm" onClick={() => navigate(`/client/hire/${p.id}`)}>
                          Accept &amp; Hire
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
