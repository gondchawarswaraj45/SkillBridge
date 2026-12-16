import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, DollarSign, Edit3, Eye, MessageSquare, Undo2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { ProposalRecord } from '@/context/AppContext';
import type { ProposalStatus } from '@skillbridge/shared';

interface ProposalCardProps {
  proposal: ProposalRecord;
  viewer?: 'freelancer' | 'client';
  onWithdraw?: (id: string) => void;
  onEdit?: (proposal: ProposalRecord) => void;
  onAccept?: (id: string) => void;
  onShortlist?: (id: string) => void;
  onReject?: (id: string) => void;
}

export const proposalStatusBadge = (
  status: ProposalStatus,
  clientViewed?: boolean
): { label: string; variant: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'neutral' } => {
  if (status === 'ACCEPTED') return { label: 'Accepted', variant: 'success' };
  if (status === 'SHORTLISTED') return { label: 'Shortlisted', variant: 'primary' };
  if (status === 'REJECTED') return { label: 'Rejected', variant: 'danger' };
  if (status === 'WITHDRAWN') return { label: 'Withdrawn', variant: 'neutral' };
  if (clientViewed) return { label: 'Viewed by Client', variant: 'secondary' };
  return { label: 'Pending Review', variant: 'warning' };
};

export const ProposalCard: React.FC<ProposalCardProps> = ({
  proposal,
  viewer = 'freelancer',
  onWithdraw,
  onEdit,
  onAccept,
  onShortlist,
  onReject,
}) => {
  const statusInfo = proposalStatusBadge(proposal.status, proposal.clientViewed);
  const canEditOrWithdraw = proposal.status === 'SUBMITTED';

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">{proposal.id}</span>
            <Badge variant={statusInfo.variant} size="sm">
              {statusInfo.label}
            </Badge>
            <span className="text-xs text-slate-400">Submitted {proposal.submittedAt}</span>
            {proposal.updatedAt && (
              <span className="text-xs text-slate-400">· Updated {proposal.updatedAt}</span>
            )}
          </div>
          <Link
            to={
              viewer === 'freelancer'
                ? `/freelancer/proposals/${proposal.id}`
                : `/client/proposals/${proposal.id}`
            }
            className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500 transition-colors"
          >
            {proposal.jobTitle}
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {viewer === 'freelancer'
              ? `Client: ${proposal.clientName}`
              : `Candidate: ${proposal.freelancerName}`}
          </p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400 flex items-center sm:justify-end gap-1">
            <DollarSign className="w-4 h-4" />
            {proposal.proposedBudget.toLocaleString()}
          </p>
          <p className="text-xs text-slate-400 flex items-center sm:justify-end gap-1">
            <Clock className="w-3.5 h-3.5" /> {proposal.duration}
          </p>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl leading-relaxed line-clamp-3">
        {proposal.coverLetter}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={
              viewer === 'freelancer'
                ? `/freelancer/proposals/${proposal.id}`
                : `/client/proposals/${proposal.id}`
            }
          >
            <Button variant="outline" size="sm">
              <Eye className="w-3.5 h-3.5" /> View Proposal
            </Button>
          </Link>

          {viewer === 'freelancer' && (proposal.status === 'SHORTLISTED' || proposal.status === 'ACCEPTED') && (
            <Link to="/freelancer/messages">
              <Button variant="ghost" size="sm">
                <MessageSquare className="w-3.5 h-3.5" /> Message Client
              </Button>
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewer === 'freelancer' && canEditOrWithdraw && onEdit && (
            <Button size="sm" variant="outline" onClick={() => onEdit(proposal)}>
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </Button>
          )}
          {viewer === 'freelancer' && canEditOrWithdraw && onWithdraw && (
            <Button size="sm" variant="danger" onClick={() => onWithdraw(proposal.id)}>
              <Undo2 className="w-3.5 h-3.5" /> Withdraw Proposal
            </Button>
          )}
          {viewer === 'client' && proposal.status === 'SUBMITTED' && onShortlist && (
            <Button size="sm" variant="outline" onClick={() => onShortlist(proposal.id)}>
              Shortlist
            </Button>
          )}
          {viewer === 'client' && (proposal.status === 'SUBMITTED' || proposal.status === 'SHORTLISTED') && onAccept && (
            <Button size="sm" variant="primary" onClick={() => onAccept(proposal.id)}>
              Accept &amp; Hire
            </Button>
          )}
          {viewer === 'client' && (proposal.status === 'SUBMITTED' || proposal.status === 'SHORTLISTED') && onReject && (
            <Button size="sm" variant="ghost" onClick={() => onReject(proposal.id)}>
              Reject
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
