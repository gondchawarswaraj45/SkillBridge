import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Github,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp, Milestone } from '@/context/AppContext';

export const DeliverableReviewView: React.FC = () => {
  const { approveMilestone, requestMilestoneRevision, addMilestoneComment } = useApp();
  const { effectiveContractId, contractMilestones } = useWorkspaceScope();

  const reviewQueue = contractMilestones.filter(
    (m) =>
      m.status === 'UNDER_REVIEW' ||
      m.status === 'IN_REVIEW' ||
      m.status === 'SUBMITTED' ||
      m.status === 'RESUBMITTED'
  );
  const completedHistory = contractMilestones.filter((m) => m.status === 'COMPLETED');

  const [revTarget, setRevTarget] = useState<Milestone | null>(null);
  const [revNotes, setRevNotes] = useState(
    'Please clarify test coverage on edge cases and include updated deployment instructions.'
  );
  const [revDeadline, setRevDeadline] = useState('Nov 18, 2026');
  const [feedbackMap, setFeedbackMap] = useState<Record<number, string>>({});

  const handleRequestRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTarget) return;
    requestMilestoneRevision(revTarget.num, revNotes, revDeadline, effectiveContractId);
    setRevTarget(null);
  };

  const renderMilestoneReviewCard = (m: Milestone, allowActions: boolean) => {
    const badge = milestoneStatusMeta(m.status);
    const feedback = feedbackMap[m.num] || '';

    return (
      <Card key={m.num} className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="neutral" size="sm">Milestone #{m.num}</Badge>
              <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
              {m.submittedAt && (
                <span className="text-[11px] text-slate-400">Submitted {m.submittedAt}</span>
              )}
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
              {m.title}
            </h3>
          </div>
          <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">
            ${m.amount.toLocaleString()}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2.5">
          <p className="font-bold text-slate-800 dark:text-slate-200">Deliverable Submission Notes</p>
          <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">
            {m.deliverableNotes || 'Deliverable package uploaded cleanly for review.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {m.githubUrl && (
              <a
                href={m.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-brand-500 hover:underline"
              >
                <Github className="w-3.5 h-3.5" /> Inspect Repository <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {(m.liveDemoUrl || m.deliverableUrl) && (
              <a
                href={m.liveDemoUrl || m.deliverableUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Open Live Preview <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          {m.deliverableFiles && m.deliverableFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {m.deliverableFiles.map((fileName) => (
                <Button
                  key={fileName}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    triggerTextDownload(fileName, `SkillBridge Deliverable Package: ${fileName}`)
                  }
                  className="gap-1.5 text-xs"
                >
                  <Download className="w-3.5 h-3.5" /> {fileName}
                </Button>
              ))}
            </div>
          )}
        </div>

        {allowActions && (
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Add reviewer feedback comment (optional)..."
                value={feedback}
                onChange={(e) => setFeedbackMap((prev) => ({ ...prev, [m.num]: e.target.value }))}
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (feedback.trim()) {
                    addMilestoneComment(m.num, feedback, effectiveContractId);
                    setFeedbackMap((prev) => ({ ...prev, [m.num]: '' }));
                  }
                }}
                className="gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Add Feedback
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRevTarget(m)}
                className="gap-1.5 text-rose-600 border-rose-300 dark:border-rose-800"
              >
                <RotateCcw className="w-4 h-4" /> Request Revision
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => approveMilestone(m.num, effectiveContractId)}
                className="gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve Deliverable &amp; Release ${m.amount.toLocaleString()}
              </Button>
            </div>
          </div>
        )}
      </Card>
    );
  };

  return (
    <WorkspaceShell activeSection="deliverables">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-brand-500" /> Client Deliverable Review Queue
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Inspect submitted milestones, download verification artifacts, request revisions, or release escrow funds.
          </p>
        </div>

        {reviewQueue.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-500" />}
            title="Review queue is clear"
            description="No deliverables are currently awaiting client review on this project."
          />
        ) : (
          <div className="space-y-4">
            {reviewQueue.map((m) => renderMilestoneReviewCard(m, true))}
          </div>
        )}

        {completedHistory.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">
              Approved &amp; Paid Deliverables ({completedHistory.length})
            </h3>
            <div className="space-y-3">
              {completedHistory.map((m) => renderMilestoneReviewCard(m, false))}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(revTarget)}
        onClose={() => setRevTarget(null)}
        title={revTarget ? `Request Revision — Milestone #${revTarget.num}` : 'Request Revision'}
      >
        <form onSubmit={handleRequestRevision} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Specific Changes Required
            </label>
            <textarea
              rows={4}
              value={revNotes}
              onChange={(e) => setRevNotes(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <Input
            label="Revision Deadline"
            value={revDeadline}
            onChange={(e) => setRevDeadline(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRevTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Request Revision
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
};
