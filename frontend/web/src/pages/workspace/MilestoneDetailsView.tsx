import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  ExternalLink,
  FileText,
  Github,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp } from '@/context/AppContext';

export const MilestoneDetailsView: React.FC = () => {
  const { milestoneId } = useParams<{ milestoneId: string }>();
  const {
    fundMilestone,
    startMilestone,
    approveMilestone,
    requestMilestoneRevision,
    addMilestoneComment,
  } = useApp();
  const {
    portalRole,
    basePath,
    effectiveContractId,
    contractMilestones,
  } = useWorkspaceScope();

  const milestone =
    contractMilestones.find(
      (m) => String(m.num) === milestoneId || m.id === milestoneId
    ) || contractMilestones[0];

  const [commentText, setCommentText] = useState('');
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState(
    'Please include automated integration test output and update the Swagger annotations.'
  );
  const [revisionDeadline, setRevisionDeadline] = useState('Nov 16, 2026');

  if (!milestone) {
    return (
      <WorkspaceShell activeSection="milestones">
        <Card className="p-8 text-center">
          <p className="text-sm font-bold text-slate-500">Milestone not found for this project.</p>
        </Card>
      </WorkspaceShell>
    );
  }

  const badge = milestoneStatusMeta(milestone.status);
  const isPending = milestone.status === 'PENDING' || milestone.status === 'UPCOMING';
  const isReviewable =
    milestone.status === 'UNDER_REVIEW' ||
    milestone.status === 'IN_REVIEW' ||
    milestone.status === 'SUBMITTED' ||
    milestone.status === 'RESUBMITTED';

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addMilestoneComment(milestone.num, commentText, effectiveContractId);
    setCommentText('');
  };

  const handleRequestRevision = (e: React.FormEvent) => {
    e.preventDefault();
    requestMilestoneRevision(
      milestone.num,
      revisionNotes.trim(),
      revisionDeadline.trim(),
      effectiveContractId
    );
    setRevisionModalOpen(false);
  };

  return (
    <WorkspaceShell activeSection="milestones">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold">
                  Milestone #{milestone.num}
                </span>
                <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
              </div>
              <span className="text-lg font-extrabold text-brand-600 dark:text-brand-400 flex items-center gap-0.5">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                {milestone.amount.toLocaleString()}
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {milestone.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-brand-500" /> {milestone.date}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Scope &amp; Deliverables Description
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {milestone.description || 'Execute contracted engineering work according to specifications.'}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Acceptance Requirements
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {(milestone.requirements || ['Complete implementation & verification']).map((req) => (
                  <li key={req} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {milestone.status === 'REVISION_REQUESTED' && milestone.revisionNotes && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1.5 text-xs">
                <p className="font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Revision Requested
                  {milestone.revisionDeadline ? ` · Due ${milestone.revisionDeadline}` : ''}
                </p>
                <p className="text-rose-600 dark:text-rose-200">{milestone.revisionNotes}</p>
              </div>
            )}

            {(milestone.deliverableNotes || milestone.githubUrl || milestone.liveDemoUrl || milestone.deliverableUrl) && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
                <p className="font-extrabold text-slate-900 dark:text-white">Latest Submitted Deliverable</p>
                {milestone.deliverableNotes && (
                  <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">
                    {milestone.deliverableNotes}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  {milestone.githubUrl && (
                    <a
                      href={milestone.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-brand-500 hover:underline"
                    >
                      <Github className="w-3.5 h-3.5" /> GitHub Repository <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {(milestone.liveDemoUrl || milestone.deliverableUrl) && (
                    <a
                      href={milestone.liveDemoUrl || milestone.deliverableUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Live Demo / Artifact <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {milestone.deliverableFiles && milestone.deliverableFiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {milestone.deliverableFiles.map((file) => (
                      <Badge key={file} variant="neutral" size="sm">
                        <FileText className="w-3 h-3 mr-1" /> {file}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-500" /> Clarification &amp; Review Comments
            </h3>

            <div className="space-y-3">
              {(milestone.comments || []).length === 0 ? (
                <p className="text-xs text-slate-500">No milestone notes posted yet.</p>
              ) : (
                milestone.comments?.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {c.author} <span className="text-[11px] font-bold text-brand-500">({c.role})</span>
                      </span>
                      <span className="text-[11px] text-slate-400">{c.time}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Ask a clarification or post a status update..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <Button type="submit" variant="primary" size="sm" className="gap-1.5">
                <Send className="w-3.5 h-3.5" /> Post
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Milestone Actions
            </h3>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Escrow Allocation</span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  ${milestone.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment State</span>
                <span className="font-bold text-brand-500">{badge.label}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {portalRole === 'client' && isPending && (
                <Button
                  variant="primary"
                  className="w-full gap-1.5"
                  onClick={() => fundMilestone(milestone.num, effectiveContractId)}
                >
                  <ShieldCheck className="w-4 h-4" /> Fund Escrow (${milestone.amount.toLocaleString()})
                </Button>
              )}

              {portalRole === 'client' && isReviewable && (
                <>
                  <Button
                    variant="primary"
                    className="w-full gap-1.5"
                    onClick={() => approveMilestone(milestone.num, effectiveContractId)}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve &amp; Release Payment
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-1.5 text-rose-600 border-rose-300 dark:border-rose-800"
                    onClick={() => setRevisionModalOpen(true)}
                  >
                    <RotateCcw className="w-4 h-4" /> Request Revision
                  </Button>
                </>
              )}

              {portalRole === 'freelancer' && milestone.status === 'FUNDED' && (
                <Button
                  variant="primary"
                  className="w-full gap-1.5"
                  onClick={() => startMilestone(milestone.num, effectiveContractId)}
                >
                  <Play className="w-4 h-4" /> Start Work
                </Button>
              )}

              {portalRole === 'freelancer' && milestone.status === 'IN_PROGRESS' && (
                <Link to={`${basePath}/submit-work?milestone=${milestone.num}`} className="block">
                  <Button variant="primary" className="w-full gap-1.5">
                    <Upload className="w-4 h-4" /> Submit Deliverable
                  </Button>
                </Link>
              )}

              {portalRole === 'freelancer' && milestone.status === 'REVISION_REQUESTED' && (
                <Link to={`${basePath}/revisions?milestone=${milestone.num}`} className="block">
                  <Button variant="danger" className="w-full gap-1.5">
                    <RotateCcw className="w-4 h-4" /> Submit Revised Work
                  </Button>
                </Link>
              )}

              <Link to={`/${portalRole}/messages`} className="block">
                <Button variant="outline" className="w-full gap-1.5">
                  <MessageSquare className="w-4 h-4" />
                  {portalRole === 'client' ? 'Contact Freelancer' : 'Request Clarification'}
                </Button>
              </Link>

              <Link to={portalRole === 'client' ? '/client/payments' : '/freelancer/earnings'} className="block">
                <Button variant="ghost" className="w-full gap-1.5">
                  <CreditCard className="w-4 h-4" /> View Payment Status
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={revisionModalOpen}
        onClose={() => setRevisionModalOpen(false)}
        title={`Request Revision — Milestone #${milestone.num}`}
      >
        <form onSubmit={handleRequestRevision} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Required Changes / Feedback
            </label>
            <textarea
              rows={4}
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <Input
            label="Revision Deadline"
            value={revisionDeadline}
            onChange={(e) => setRevisionDeadline(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRevisionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Send Revision Request
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
};
