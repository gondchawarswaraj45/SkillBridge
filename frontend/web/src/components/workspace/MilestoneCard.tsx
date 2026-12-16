import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  Eye,
  FileCode2,
  Play,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Milestone, MilestoneLifecycleStatus } from '@/context/AppContext';

export function milestoneStatusMeta(status: MilestoneLifecycleStatus): {
  label: string;
  variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral' | 'outline';
} {
  switch (status) {
    case 'COMPLETED':
    case 'APPROVED':
      return { label: 'Approved · Paid', variant: 'success' };
    case 'UNDER_REVIEW':
    case 'IN_REVIEW':
    case 'SUBMITTED':
      return { label: 'Under Review', variant: 'warning' };
    case 'RESUBMITTED':
      return { label: 'Resubmitted · Review', variant: 'warning' };
    case 'REVISION_REQUESTED':
      return { label: 'Revision Requested', variant: 'danger' };
    case 'IN_PROGRESS':
      return { label: 'In Progress', variant: 'primary' };
    case 'FUNDED':
      return { label: 'Funded (Escrow)', variant: 'secondary' };
    case 'PENDING':
    case 'UPCOMING':
    default:
      return { label: 'Pending Funding', variant: 'neutral' };
  }
}

interface MilestoneCardProps {
  milestone: Milestone;
  role: 'client' | 'freelancer';
  detailsHref: string;
  submitWorkHref?: string;
  reviewHref?: string;
  revisionsHref?: string;
  onFund?: () => void;
  onStart?: () => void;
  onApprove?: () => void;
  onEdit?: () => void;
}

export const MilestoneCard: React.FC<MilestoneCardProps> = ({
  milestone,
  role,
  detailsHref,
  submitWorkHref,
  reviewHref,
  revisionsHref,
  onFund,
  onStart,
  onApprove,
  onEdit,
}) => {
  const badge = milestoneStatusMeta(milestone.status);
  const isReviewable =
    milestone.status === 'UNDER_REVIEW' ||
    milestone.status === 'IN_REVIEW' ||
    milestone.status === 'SUBMITTED' ||
    milestone.status === 'RESUBMITTED';
  const isPendingFunding = milestone.status === 'PENDING' || milestone.status === 'UPCOMING';

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Milestone #{milestone.num}
            </span>
            <Badge variant={badge.variant} size="sm">
              {badge.label}
            </Badge>
            {milestone.status === 'COMPLETED' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Payment Released
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
            <Link to={detailsHref} className="hover:text-brand-500 transition-colors">
              {milestone.title}
            </Link>
          </h3>

          {milestone.description && (
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {milestone.description}
            </p>
          )}
        </div>

        <div className="sm:text-right shrink-0 space-y-1">
          <p className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex sm:justify-end items-center gap-0.5">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            {milestone.amount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex sm:justify-end items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-brand-500" /> {milestone.date}
          </p>
        </div>
      </div>

      {milestone.status === 'REVISION_REQUESTED' && milestone.revisionNotes && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs space-y-1">
          <p className="font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Client Revision Request
            {milestone.revisionDeadline ? ` · Due ${milestone.revisionDeadline}` : ''}
          </p>
          <p className="text-rose-600 dark:text-rose-200">{milestone.revisionNotes}</p>
        </div>
      )}

      {milestone.deliverableNotes && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 text-xs space-y-1.5">
          <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <FileCode2 className="w-3.5 h-3.5 text-brand-500" /> Latest Submission Notes
          </p>
          <p className="text-slate-600 dark:text-slate-300 line-clamp-2">{milestone.deliverableNotes}</p>
          {milestone.deliverableFiles && milestone.deliverableFiles.length > 0 && (
            <p className="text-[11px] text-slate-500">
              Attached files: {milestone.deliverableFiles.join(', ')}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{milestone.requirements?.length || 1} requirement(s) tracked</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={detailsHref}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Eye className="w-3.5 h-3.5" /> View Details
            </Button>
          </Link>

          {role === 'client' && isPendingFunding && onFund && (
            <Button variant="primary" size="sm" onClick={onFund} className="gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Fund Escrow
            </Button>
          )}

          {role === 'client' && isPendingFunding && onEdit && (
            <Button variant="ghost" size="sm" onClick={onEdit} className="gap-1">
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </Button>
          )}

          {role === 'client' && isReviewable && (
            <>
              {reviewHref && (
                <Link to={reviewHref}>
                  <Button variant="secondary" size="sm" className="gap-1.5">
                    Review Deliverable <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
              {onApprove && (
                <Button variant="primary" size="sm" onClick={onApprove} className="gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Pay
                </Button>
              )}
            </>
          )}

          {role === 'freelancer' && milestone.status === 'FUNDED' && onStart && (
            <Button variant="primary" size="sm" onClick={onStart} className="gap-1.5">
              <Play className="w-3.5 h-3.5" /> Start Milestone
            </Button>
          )}

          {role === 'freelancer' && milestone.status === 'IN_PROGRESS' && submitWorkHref && (
            <Link to={submitWorkHref}>
              <Button variant="primary" size="sm" className="gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Submit Work
              </Button>
            </Link>
          )}

          {role === 'freelancer' && milestone.status === 'REVISION_REQUESTED' && revisionsHref && (
            <Link to={revisionsHref}>
              <Button variant="danger" size="sm" className="gap-1.5">
                Submit Revised Work <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
};
