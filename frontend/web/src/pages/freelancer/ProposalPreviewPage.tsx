import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Edit3, Paperclip, Send, X } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { clearProposalDraft, loadProposalDraft } from '@/pages/freelancer/proposalDraftStore';

export const ProposalPreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { jobs, submitProposal } = useApp();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];
  const draft = loadProposalDraft(job?.id || 1, {
    jobId: job?.id || 1,
    coverLetter: 'Excited to collaborate on your project scope.',
    proposedBudget: 4500,
    duration: job?.duration || '1-3 months',
    relevantExperience: 'Relevant full stack architecture and verified delivery track record.',
    attachments: [],
    milestonesPlan: [],
    qualityScore: 88,
  });

  if (!job) return null;

  const handleConfirmSubmit = () => {
    submitProposal(job.id, draft.coverLetter, Number(draft.proposedBudget), draft.duration, {
      relevantExperience: draft.relevantExperience,
      attachments: draft.attachments.map((f) => ({ name: f.name, size: f.size })),
      milestonesPlan: draft.milestonesPlan.map((m) => ({
        title: m.title,
        amount: m.amount,
        duration: m.duration,
      })),
    });
    clearProposalDraft(job.id);
    navigate('/freelancer/proposals');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <Badge variant="primary" size="sm">Pre-Submission Preview</Badge>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{job.title}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Client: {job.client}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">
                ${Number(draft.proposedBudget).toLocaleString()}
              </p>
              <p className="text-xs text-slate-400">{draft.duration}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cover Letter
            </h2>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {draft.coverLetter}
            </div>
          </div>

          {draft.relevantExperience && (
            <div className="space-y-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Relevant Experience
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{draft.relevantExperience}</p>
            </div>
          )}

          {draft.milestonesPlan.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Proposed Milestones
              </h2>
              <div className="space-y-2">
                {draft.milestonesPlan.map((ms) => (
                  <div
                    key={ms.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {ms.title} ({ms.duration})
                    </span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      ${Number(ms.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {draft.attachments.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Attachments
              </h2>
              <div className="flex flex-wrap gap-2">
                {draft.attachments.map((file) => (
                  <Badge key={file.id} variant="neutral" size="sm">
                    <Paperclip className="w-3 h-3 mr-1" /> {file.name} ({file.size})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => navigate(`/freelancer/jobs/${job.id}`)}>
              <X className="w-4 h-4" /> Cancel
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => navigate(`/freelancer/jobs/${job.id}/apply`)}>
                <Edit3 className="w-4 h-4" /> Edit Proposal
              </Button>
              <Button variant="primary" size="lg" onClick={handleConfirmSubmit}>
                <Send className="w-4 h-4" /> Submit Now
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
