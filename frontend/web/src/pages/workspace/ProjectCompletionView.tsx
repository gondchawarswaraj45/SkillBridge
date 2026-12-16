import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Download,
  FileText,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp } from '@/context/AppContext';

export const ProjectCompletionView: React.FC = () => {
  const { completeContract } = useApp();
  const { contract, basePath, contractMilestones, contractFiles } = useWorkspaceScope();

  const completedMilestones = contractMilestones.filter((m) => m.status === 'COMPLETED');
  const totalPaid = completedMilestones.reduce((acc, m) => acc + m.amount, 0);
  const finalDeliverableNames = Array.from(
    new Set([
      ...contractMilestones.flatMap((m) => m.deliverableFiles || []),
      ...contractFiles.map((f) => f.name),
    ])
  );

  const [rating, setRating] = useState(contract.clientReview?.rating || 5);
  const [reviewComment, setReviewComment] = useState(
    contract.clientReview?.comment ||
      'Exceptional architecture discipline, transparent milestone communication, and production-ready code delivery.'
  );
  const [showReviewBox, setShowReviewBox] = useState(false);

  const handleDownloadFinalFiles = () => {
    const summary = [
      `SKILLBRIDGE FINAL PROJECT HANDOFF BUNDLE`,
      `Contract #${contract.id}: ${contract.title}`,
      `Client: ${contract.clientName} | Specialist: ${contract.freelancerName}`,
      `Completed Milestones: ${completedMilestones.length}/${contractMilestones.length}`,
      `Total Released: $${totalPaid.toLocaleString()} USD`,
      ``,
      `Deliverables Included:`,
      ...(finalDeliverableNames.length > 0 ? finalDeliverableNames.map((f) => ` - ${f}`) : [' - Master Release Package']),
    ].join('\n');
    triggerTextDownload(`SkillBridge_Final_Bundle_Contract_${contract.id}.txt`, summary);
  };

  const handleConfirmCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    completeContract(contract.id, { rating, comment: reviewComment.trim() });
    setShowReviewBox(false);
  };

  return (
    <WorkspaceShell activeSection="completion">
      <div className="space-y-6">
        <Card className="p-6 sm:p-8 space-y-6 border-t-4 border-t-emerald-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge variant={contract.status === 'COMPLETED' ? 'success' : 'primary'} size="md">
                  {contract.status === 'COMPLETED' ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> CONTRACT COMPLETED
                    </span>
                  ) : (
                    'READY FOR COMPLETION HANDOFF'
                  )}
                </Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-emerald-500" /> Project Completion &amp; Sign-Off
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Verify completed milestones, download final deliverable archives, release remaining sign-off, and submit a public specialist review.
              </p>
            </div>

            <Button variant="outline" size="sm" onClick={handleDownloadFinalFiles} className="gap-1.5 shrink-0">
              <Download className="w-4 h-4" /> Download Final Files
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-400 block">Completed Milestones</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {completedMilestones.length} of {contractMilestones.length}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-400 block">Total Payment Released</span>
              <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                ${totalPaid.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-400 block">Completion Status</span>
              <p className="text-base font-extrabold text-brand-600 dark:text-brand-400 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> {contract.status}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Milestone Sign-off Breakdown
              </h3>
              <div className="space-y-2">
                {contractMilestones.map((m) => {
                  const meta = milestoneStatusMeta(m.status);
                  return (
                    <div
                      key={m.num}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          #{m.num} {m.title}
                        </p>
                        <p className="text-[11px] text-slate-400">{m.date}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={meta.variant} size="sm">{meta.label}</Badge>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          ${m.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Final Deliverables Inventory ({finalDeliverableNames.length})
              </h3>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700 space-y-2">
                {finalDeliverableNames.length === 0 ? (
                  <p className="text-xs text-slate-500">All project files archived inside workspace vault.</p>
                ) : (
                  finalDeliverableNames.map((fileName) => (
                    <div
                      key={fileName}
                      className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-slate-200/60 dark:border-slate-700/60"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 truncate">
                        <FileText className="w-3.5 h-3.5 text-brand-500 shrink-0" /> {fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerTextDownload(fileName, `SkillBridge Final Deliverable: ${fileName}`)}
                        className="text-brand-500 font-bold hover:underline shrink-0"
                      >
                        Download
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {contract.clientReview && !showReviewBox && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                  Submitted Specialist Review ({contract.clientReview.rating} / 5 ★)
                </span>
                <span className="text-[11px] text-emerald-600">{contract.clientReview.submittedAt}</span>
              </div>
              <p className="text-emerald-800 dark:text-emerald-200">{contract.clientReview.comment}</p>
            </div>
          )}

          {(contract.status !== 'COMPLETED' || showReviewBox) && (
            <form onSubmit={handleConfirmCompletion} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Rate {contract.freelancerName} &amp; Finalize Contract
                </h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
                placeholder="Share feedback on delivery speed, communication, and code quality..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />

              <div className="flex flex-wrap justify-end gap-2">
                <Link to={basePath}>
                  <Button type="button" variant="outline">Back to Workspace</Button>
                </Link>
                <Button type="submit" variant="primary" className="gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Confirm Project Completion &amp; Leave Review
                </Button>
              </div>
            </form>
          )}

          {contract.status === 'COMPLETED' && !showReviewBox && (
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowReviewBox(true)} className="gap-1.5">
                <Star className="w-4 h-4 text-amber-400" /> Leave / Update Review
              </Button>
              <Link to="/client/contracts">
                <Button variant="primary">View All Contracts</Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </WorkspaceShell>
  );
};
