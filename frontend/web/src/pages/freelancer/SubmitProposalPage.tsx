import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { FileUpload, UploadedFileItem } from '@/components/ui/FileUpload';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { aiService } from '@/services/ai.service';
import { proposalSubmitSchema } from '@skillbridge/shared';
import {
  clearProposalDraft,
  loadProposalDraft,
  ProposalDraft,
  saveProposalDraft,
} from '@/pages/freelancer/proposalDraftStore';

export const SubmitProposalPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { jobs, submitProposal, freelancerProfile } = useApp();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];

  const extractBudget = (s: string) => {
    const matches = s.replace(/,/g, '').match(/\d+/g);
    return matches ? Number(matches[matches.length - 1]) : 4500;
  };

  const initialBid = job ? extractBudget(job.budget) : 4500;
  const fallbackDraft: ProposalDraft = {
    jobId: job?.id || 1,
    coverLetter: job
      ? `Hello ${job.client} team,\n\nI would love to help deliver "${job.title}". With ${freelancerProfile.experienceYears} years of hands-on experience in ${job.skills.slice(0, 3).join(', ')}, I can ship production code with structured milestones and transparent weekly progress demos.`
      : '',
    proposedBudget: initialBid,
    duration: job?.duration || '1-3 months',
    relevantExperience: `${freelancerProfile.professionalTitle} · Delivered similar ${job?.category || 'Software'} engagements using ${freelancerProfile.skills.slice(0, 4).join(', ')}.`,
    attachments: [],
    milestonesPlan: [
      { id: 'ms-1', title: 'Architecture & Environment Setup', amount: Math.round(initialBid * 0.3), duration: 'Week 1' },
      { id: 'ms-2', title: 'Core Build & QA Acceptance', amount: Math.round(initialBid * 0.7), duration: 'Weeks 2-4' },
    ],
    qualityScore: 84,
  };

  const [draft, setDraft] = useState<ProposalDraft>(() =>
    loadProposalDraft(job?.id || 1, fallbackDraft)
  );
  const [error, setError] = useState('');

  if (!job) {
    return (
      <DashboardLayout role="freelancer">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Project Not Found</p>
          <Link to="/freelancer/jobs">
            <Button>Browse Projects</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const updateDraft = (patch: Partial<ProposalDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveDraft = () => {
    saveProposalDraft(job.id, draft);
    toast.success('Proposal Draft Saved', 'Your cover letter, milestone splits, and attachments are saved locally.');
  };

  const handlePreview = () => {
    saveProposalDraft(job.id, draft);
    navigate(`/freelancer/jobs/${job.id}/apply/preview`);
  };

  const runAiAction = async (mode: 'generate' | 'improve' | 'grammar' | 'customize' | 'quality') => {
    try {
      if (mode === 'generate') {
        const { data: text } = await aiService.improveProposal(job.title, '', job.skills);
        updateDraft({ coverLetter: text, qualityScore: 91 });
        toast.success('AI Proposal Generated', 'Generated a tailored project execution pitch.');
      } else if (mode === 'improve') {
        const { data: text } = await aiService.improveProposal(
          job.title,
          draft.coverLetter,
          job.skills
        );
        updateDraft({ coverLetter: text, qualityScore: Math.min(97, draft.qualityScore + 6) });
        toast.success('Proposal Improved', 'Enhanced clarity and structured milestone framing.');
      } else if (mode === 'grammar') {
      const polished = draft.coverLetter
        .replace(/\bi\b/g, 'I')
        .replace(/\s{2,}/g, ' ')
        .trim();
      updateDraft({ coverLetter: polished, qualityScore: Math.min(96, draft.qualityScore + 3) });
      toast.success('Grammar Checked', 'Applied formatting and clarity polish.');
    } else if (mode === 'customize') {
      const customNote = `\n\nMatched Capabilities for ${job.client}:\n• Proven stack fit: ${job.skills.join(', ')}\n• Target Timeline: ${draft.duration} with escrow-verified checkpoints.`;
      const next = draft.coverLetter.includes('Matched Capabilities')
        ? draft.coverLetter
        : `${draft.coverLetter}${customNote}`;
      updateDraft({ coverLetter: next, qualityScore: Math.min(98, draft.qualityScore + 5) });
      toast.success('Customized for Brief', `Aligned pitch explicitly to ${job.skills.slice(0, 3).join(', ')}.`);
    } else {
      const lenScore = Math.min(40, Math.round(draft.coverLetter.trim().length / 8));
      const msScore = draft.milestonesPlan.length >= 2 ? 30 : 15;
      const expScore = draft.relevantExperience.trim().length > 20 ? 28 : 15;
      const computed = Math.min(98, lenScore + msScore + expScore);
      updateDraft({ qualityScore: computed });
      toast.info('Quality Score Refreshed', `Estimated win-readiness score: ${computed}/100`);
    }
    } catch (err) {
      toast.error('AI Assistant Error', err instanceof Error ? err.message : 'Unable to run AI action.');
    }
  };

  const addMilestoneRow = () => {
    updateDraft({
      milestonesPlan: [
        ...draft.milestonesPlan,
        { id: `ms-${Date.now()}`, title: 'Additional Deliverable Milestone', amount: 500, duration: '1 week' },
      ],
    });
  };

  const updateMilestoneRow = (msId: string, field: string, value: string | number) => {
    updateDraft({
      milestonesPlan: draft.milestonesPlan.map((m) =>
        m.id === msId ? { ...m, [field]: value } : m
      ),
    });
  };

  const removeMilestoneRow = (msId: string) => {
    updateDraft({
      milestonesPlan: draft.milestonesPlan.filter((m) => m.id !== msId),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const check = proposalSubmitSchema.safeParse({
      jobId: String(job.id),
      coverLetter: draft.coverLetter,
      proposedBudget: Number(draft.proposedBudget),
      estimatedDays: 30,
    });
    if (!check.success) {
      setError(check.error.errors[0]?.message || 'Verify proposal inputs.');
      return;
    }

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
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Submit Proposal</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Applying to <span className="font-bold text-slate-800 dark:text-slate-200">{job.title}</span> ({job.client})
            </p>
          </div>
          {draft.savedAt && (
            <Badge variant="success" size="sm">
              Draft Saved at {draft.savedAt}
            </Badge>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Proposal Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            <Card className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Proposed Bid Amount ($ USD)"
                  type="number"
                  min={100}
                  value={draft.proposedBudget}
                  onChange={(e) => updateDraft({ proposedBudget: Number(e.target.value) })}
                  required
                />
                <Input
                  label="Estimated Delivery Time"
                  placeholder="e.g. 4 weeks or 1-3 months"
                  value={draft.duration}
                  onChange={(e) => updateDraft({ duration: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Cover Letter
                </label>
                <textarea
                  rows={7}
                  value={draft.coverLetter}
                  onChange={(e) => updateDraft({ coverLetter: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Relevant Experience &amp; Proof
                </label>
                <textarea
                  rows={3}
                  value={draft.relevantExperience}
                  onChange={(e) => updateDraft({ relevantExperience: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>

              {/* Proposed Milestones */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Proposed Milestone Breakdown ({draft.milestonesPlan.length})
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={addMilestoneRow}>
                    <Plus className="w-3.5 h-3.5" /> Add Milestone
                  </Button>
                </div>

                <div className="space-y-3">
                  {draft.milestonesPlan.map((ms) => (
                    <div
                      key={ms.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800"
                    >
                      <div className="sm:col-span-6">
                        <Input
                          label="Milestone Title"
                          value={ms.title}
                          onChange={(e) => updateMilestoneRow(ms.id, 'title', e.target.value)}
                          required
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <Input
                          label="Amount ($)"
                          type="number"
                          value={ms.amount}
                          onChange={(e) => updateMilestoneRow(ms.id, 'amount', Number(e.target.value))}
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          label="Timeframe"
                          value={ms.duration}
                          onChange={(e) => updateMilestoneRow(ms.id, 'duration', e.target.value)}
                          required
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {draft.milestonesPlan.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMilestoneRow(ms.id)}
                            aria-label="Remove milestone"
                            className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <FileUpload
                label="Supporting Attachments (Portfolio PDF, Estimates, Architecture Diagram)"
                files={draft.attachments as UploadedFileItem[]}
                onChange={(nextFiles) => updateDraft({ attachments: nextFiles })}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" onClick={handleSaveDraft}>
                  <Save className="w-4 h-4" /> Save Draft
                </Button>

                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={handlePreview}>
                    <Eye className="w-4 h-4" /> Preview Proposal
                  </Button>
                  <Button type="submit" variant="primary">
                    <Send className="w-4 h-4" /> Submit Proposal
                  </Button>
                </div>
              </div>
            </Card>
          </form>

          {/* AI Proposal Assistant Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <Card className="p-6 space-y-4 border-t-4 border-t-accent-500">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-500" /> AI Proposal Assistant
                </h2>
                <Badge variant="success" size="sm">Score: {draft.qualityScore}/100</Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enhance structure, polish grammar, and verify project alignment before previewing.
              </p>

              <div className="space-y-2">
                <Button type="button" variant="outline" size="sm" className="w-full justify-start" onClick={() => runAiAction('generate')}>
                  <Wand2 className="w-3.5 h-3.5 text-brand-500" /> Generate Proposal
                </Button>
                <Button type="button" variant="outline" size="sm" className="w-full justify-start" onClick={() => runAiAction('improve')}>
                  <Sparkles className="w-3.5 h-3.5 text-accent-500" /> Improve Proposal
                </Button>
                <Button type="button" variant="outline" size="sm" className="w-full justify-start" onClick={() => runAiAction('grammar')}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Fix Grammar
                </Button>
                <Button type="button" variant="outline" size="sm" className="w-full justify-start" onClick={() => runAiAction('customize')}>
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Customize for Project
                </Button>
                <Button type="button" variant="primary" size="sm" className="w-full" onClick={() => runAiAction('quality')}>
                  Check Proposal Quality
                </Button>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
};
