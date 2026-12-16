import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileText,
  History,
  RotateCcw,
  Send,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp, Milestone } from '@/context/AppContext';

export const WorkRevisionView: React.FC = () => {
  const { resubmitMilestoneWork } = useApp();
  const { portalRole, effectiveContractId, contractMilestones } = useWorkspaceScope();

  const revisionMilestones = contractMilestones.filter(
    (m) =>
      m.status === 'REVISION_REQUESTED' ||
      m.status === 'RESUBMITTED' ||
      Boolean(m.revisionNotes) ||
      (m.submissionsHistory && m.submissionsHistory.length > 0)
  );

  const [selected, setSelected] = useState<Milestone | null>(null);
  const [description, setDescription] = useState(
    'Addressed all client revision comments and verified updated build.'
  );
  const [githubUrl, setGithubUrl] = useState('https://github.com/gondchawarswaraj45/SkillBridge');
  const [liveDemoUrl, setLiveDemoUrl] = useState('https://demo.skillbridge.dev/v2');
  const [notes, setNotes] = useState('Added automated test evidence and Swagger examples.');
  const [filesInput, setFilesInput] = useState('Revision_Patch_Notes_v2.pdf');

  const openResubmitModal = (m: Milestone) => {
    setSelected(m);
    setGithubUrl(m.githubUrl || 'https://github.com/gondchawarswaraj45/SkillBridge');
    setLiveDemoUrl(m.liveDemoUrl || 'https://demo.skillbridge.dev/v2');
  };

  const handleResubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const files = filesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    resubmitMilestoneWork(
      selected.num,
      { description, githubUrl, liveDemoUrl, notes, files },
      effectiveContractId
    );
    setSelected(null);
  };

  return (
    <WorkspaceShell activeSection="revisions">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-brand-500" /> Work Revisions &amp; Submission History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track client change requests, revision deadlines, past submission iterations, and resubmissions.
          </p>
        </div>

        {revisionMilestones.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-500" />}
            title="No active revision requests"
            description="All submitted milestones are either on track, approved, or awaiting initial submission."
          />
        ) : (
          <div className="space-y-4">
            {revisionMilestones.map((m) => {
              const badge = milestoneStatusMeta(m.status);
              return (
                <Card key={m.num} className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral" size="sm">Milestone #{m.num}</Badge>
                        <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                        {m.title}
                      </h3>
                    </div>

                    {portalRole === 'freelancer' && m.status === 'REVISION_REQUESTED' && (
                      <Button variant="primary" size="sm" onClick={() => openResubmitModal(m)} className="gap-1.5">
                        <Send className="w-4 h-4" /> Submit Revised Work
                      </Button>
                    )}
                  </div>

                  {m.revisionNotes && (
                    <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-rose-700 dark:text-rose-300">
                        <span className="flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" /> Required Changes from Client
                        </span>
                        {m.revisionDeadline && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> Deadline: {m.revisionDeadline}
                          </span>
                        )}
                      </div>
                      <p className="text-rose-600 dark:text-rose-200">{m.revisionNotes}</p>
                    </div>
                  )}

                  {m.submissionsHistory && m.submissionsHistory.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5" /> Submission Iterations ({m.submissionsHistory.length})
                      </p>
                      <div className="space-y-2">
                        {m.submissionsHistory.map((sub) => (
                          <div
                            key={sub.id}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 dark:text-white">
                                Submitted {sub.submittedAt}
                              </span>
                              <Badge variant="outline" size="sm">{sub.status}</Badge>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">{sub.notes}</p>
                            {sub.files.length > 0 && (
                              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                <FileText className="w-3 h-3" /> {sub.files.join(', ')}
                              </p>
                            )}
                            {sub.clientFeedback && (
                              <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-300 pt-1">
                                Feedback: {sub.clientFeedback}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Submit Revised Work — Milestone #${selected.num}` : 'Submit Revised Work'}
      >
        <form onSubmit={handleResubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Summary of Changes Completed
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Updated GitHub PR / Commit URL" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
            <Input label="Updated Live Preview URL" value={liveDemoUrl} onChange={(e) => setLiveDemoUrl(e.target.value)} />
          </div>
          <Input
            label="Updated Deliverable Files (comma separated)"
            value={filesInput}
            onChange={(e) => setFilesInput(e.target.value)}
          />
          <Input label="Reviewer Note" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="gap-1.5">
              <Send className="w-4 h-4" /> Resubmit for Review
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
};
