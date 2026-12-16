import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  FileText,
  Github,
  Globe,
  Play,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp } from '@/context/AppContext';

export const SubmitDeliverableView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { startMilestone, submitMilestoneWork } = useApp();
  const { basePath, effectiveContractId, contractMilestones } = useWorkspaceScope();

  const eligibleMilestones = useMemo(
    () => contractMilestones.filter((m) => m.status !== 'COMPLETED'),
    [contractMilestones]
  );

  const preselectedParam = Number(searchParams.get('milestone'));
  const defaultMilestone =
    eligibleMilestones.find((m) => m.num === preselectedParam) ||
    eligibleMilestones.find((m) => m.status === 'IN_PROGRESS') ||
    eligibleMilestones[0] ||
    contractMilestones[0];

  const [selectedNum, setSelectedNum] = useState<number>(defaultMilestone?.num || 1);
  const currentMilestone =
    contractMilestones.find((m) => m.num === selectedNum) || defaultMilestone;

  const [description, setDescription] = useState(
    currentMilestone?.deliverableNotes ||
      'Completed milestone deliverables, unit/integration verification, and API documentation updates.'
  );
  const [githubUrl, setGithubUrl] = useState(
    currentMilestone?.githubUrl || 'https://github.com/gondchawarswaraj45/SkillBridge'
  );
  const [liveDemoUrl, setLiveDemoUrl] = useState(
    currentMilestone?.liveDemoUrl || 'https://demo.skillbridge.dev'
  );
  const [notes, setNotes] = useState('All unit tests and responsive dark/light checks passed cleanly.');
  const [files, setFiles] = useState<string[]>(
    currentMilestone?.deliverableFiles || ['Release_Verification_Report.pdf']
  );

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files || []).map((f) => f.name);
    if (chosen.length > 0) {
      setFiles((prev) => Array.from(new Set([...prev, ...chosen])));
    }
    e.target.value = '';
  };

  const handleSaveDraft = () => {
    if (!currentMilestone) return;
    submitMilestoneWork(
      currentMilestone.num,
      { description, githubUrl, liveDemoUrl, notes, files, isDraft: true },
      effectiveContractId
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMilestone) return;
    if (currentMilestone.status === 'FUNDED') {
      startMilestone(currentMilestone.num, effectiveContractId);
    }
    submitMilestoneWork(
      currentMilestone.num,
      { description, githubUrl, liveDemoUrl, notes, files, isDraft: false },
      effectiveContractId
    );
    navigate(`${basePath}/milestones/${currentMilestone.num}`);
  };

  const badge = currentMilestone ? milestoneStatusMeta(currentMilestone.status) : null;

  return (
    <WorkspaceShell activeSection="deliverables">
      <div className="max-w-4xl space-y-6">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-brand-500" /> Submit Milestone Deliverable
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Package final builds, repositories, live previews, and release notes for client inspection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Milestone
              </label>
              <select
                value={selectedNum}
                onChange={(e) => setSelectedNum(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {contractMilestones.map((m) => (
                  <option key={m.num} value={m.num}>
                    Milestone #{m.num}: {m.title} (${m.amount.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {currentMilestone && badge && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Current Lifecycle Status</span>
                  <Badge variant={badge.variant} size="sm" className="mt-1">
                    {badge.label}
                  </Badge>
                </div>
                {currentMilestone.status === 'FUNDED' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => startMilestone(currentMilestone.num, effectiveContractId)}
                    className="gap-1"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Work
                  </Button>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Submission Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Summarize what you built, test results, and verification steps..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="GitHub Repository / PR URL"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                leftIcon={<Github className="w-4 h-4" />}
              />
              <Input
                label="Live Demo / Staging URL"
                value={liveDemoUrl}
                onChange={(e) => setLiveDemoUrl(e.target.value)}
                leftIcon={<Globe className="w-4 h-4" />}
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Deliverable Files ({files.length})
                </label>
                <label className="cursor-pointer">
                  <input type="file" multiple className="hidden" onChange={handleSelectFiles} />
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-300 text-xs font-bold hover:opacity-90">
                    <Upload className="w-3.5 h-3.5" /> Upload Files
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {files.map((f) => (
                  <div
                    key={f}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <FileText className="w-3.5 h-3.5 text-brand-500" />
                    <span>{f}</span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((item) => item !== f))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Additional Reviewer Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Files also index automatically into Project Files Vault
              </div>

              <div className="flex items-center gap-2.5">
                <Button type="button" variant="outline" onClick={handleSaveDraft} className="gap-1.5">
                  <Save className="w-4 h-4" /> Save Draft
                </Button>
                <Button type="submit" variant="primary" className="gap-1.5">
                  <Send className="w-4 h-4" /> Submit for Review
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
