import React, { useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService } from '@/services/ai.service';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiProposalAssistPage: React.FC = () => {
  const { jobs, freelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [selectedJobId, setSelectedJobId] = useState(String(jobs[0]?.id || 1));
  const [draft, setDraft] = useState(
    'Hi, I have extensive experience building Spring Boot and React enterprise platforms and would love to deliver this milestone project.'
  );
  const job = jobs.find((j) => String(j.id) === selectedJobId) || jobs[0];

  const [outputText, setOutputText] = useState(
    `Execution Pitch for "${job?.title || 'Engineering Project'}":\n\nAligned stack: ${(job?.skills || freelancerProfile.skills).slice(0, 4).join(', ')}. Ready to execute on verifiable escrow milestones.`
  );
  const [score, setScore] = useState(91);

  const missingSkills = (job?.skills || []).filter(
    (req) => !freelancerProfile.skills.map((s) => s.toLowerCase()).includes(req.toLowerCase())
  );

  const executeMode = async (mode: 'Generate' | 'Improve' | 'Rewrite' | 'Analyze') => {
    try {
      const apiRes = await aiService.improveProposal(
        job?.title || 'Project',
        mode === 'Generate' ? '' : draft,
        job?.skills || []
      );
      const nextText =
        mode === 'Rewrite'
          ? `Dear ${job?.client || 'Hiring'} Engineering Team,\n\n${apiRes.data}`
          : apiRes.data;

      const nextScore = mode === 'Rewrite' ? 95 : 93;
      setOutputText(nextText);
      setScore(nextScore);
      logAiRun({
        toolName: `AI Proposal Assistant (${mode})`,
        route: '/freelancer/ai/proposal-assistant',
        inputSummary: `${job?.title || 'Custom Project'} · Budget ${job?.budget || '$4,500'}`,
        score: nextScore,
        outputSummary: `[${apiRes.source}] ${mode} pitch generated with milestone timeline and stack alignment.`,
      });
      toast.success(`${mode} Complete`, 'Proposal output updated and logged.');
    } catch (err) {
      toast.error('Proposal AI Error', err instanceof Error ? err.message : 'Retry shortly.');
    }
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Proposal Assistant"
          badge="Page 55 · Proposal Architect"
          description="Generate, improve, rewrite professionally, inspect job requirements, check pricing suggestions, and flag missing skills."
          score={score}
          scoreLabel="Win Score"
          onDownloadReport={() => {
            downloadTextReport('ai-proposal-draft.txt', `Proposal Draft — ${job?.title}`, [
              `Suggested Budget Alignment: ${job?.budget || '$4,500'}`,
              `Missing Skills Warning: ${missingSkills.join(', ') || 'None — 100% covered'}`,
              '',
              outputText,
            ]);
            toast.success('Proposal Downloaded', 'Saved ai-proposal-draft.txt');
          }}
          controls={
            <div className="space-y-4">
              <Select
                label="Target Marketplace Project"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                options={jobs.map((j) => ({ label: `${j.title} (${j.budget})`, value: String(j.id) }))}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Existing Draft / Bullet Notes
                </label>
                <textarea
                  rows={5}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="primary" onClick={() => executeMode('Generate')}>
                  <Sparkles className="w-3.5 h-3.5" /> Generate
                </Button>
                <Button size="sm" variant="outline" onClick={() => executeMode('Improve')}>
                  <Wand2 className="w-3.5 h-3.5" /> Improve
                </Button>
                <Button size="sm" variant="outline" onClick={() => executeMode('Rewrite')}>
                  Rewrite Pro
                </Button>
                <Button size="sm" variant="secondary" onClick={() => executeMode('Analyze')}>
                  Analyze Brief
                </Button>
              </div>
            </div>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant="success" size="sm">Suggested Pricing: {job?.budget || '$4,500'}</Badge>
                <Badge variant={missingSkills.length > 0 ? 'warning' : 'success'} size="sm">
                  {missingSkills.length > 0 ? `Missing Skills: ${missingSkills.join(', ')}` : 'All Brief Skills Covered'}
                </Badge>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 whitespace-pre-line text-slate-700 dark:text-slate-200 leading-relaxed">
                {outputText}
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
