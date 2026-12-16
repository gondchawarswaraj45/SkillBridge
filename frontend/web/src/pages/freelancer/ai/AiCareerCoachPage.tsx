import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiCareerCoachPage: React.FC = () => {
  const { freelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [goalRole, setGoalRole] = useState('Principal Cloud & AI Architect');
  const [targetRate, setTargetRate] = useState('120');
  const [plan, setPlan] = useState({
    readiness: 89,
    roadmap: [
      'Month 1: Publish LLM RAG + observability reference architecture case study.',
      'Month 2: Earn Kubernetes / Distributed Systems benchmark validation badge.',
      'Month 3: Raise proposal rate band from $95/hr toward $120/hr for architecture retainers.',
    ],
    interviewPrompts: [
      'Walk through designing an idempotent milestone escrow ledger under concurrent webhook retries.',
      'Explain your schema & index strategy for multi-tenant freelancer matching queries.',
    ],
    learning: ['Next.js 15 Streaming SSR', 'Kubernetes Horizontal Pod Autoscaling', 'LLM Guardrail Eval Suites'],
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const score = Math.min(96, 82 + freelancerProfile.skills.length);
    setPlan((prev) => ({ ...prev, readiness: score }));
    logAiRun({
      toolName: 'AI Career Coach',
      route: '/freelancer/ai/career-coach',
      inputSummary: `Goal: ${goalRole} · Target Rate: $${targetRate}/hr`,
      score,
      outputSummary: `Built 90-day roadmap + interview prep + 3 priority upskilling modules.`,
    });
    toast.success('Career Roadmap Updated', 'Saved personalized coaching plan to AI History.');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Career Coach"
          badge="Page 56 · Career Growth"
          description="Generate personalized career roadmaps, rate progression targets, interview prep, resume tips, and learning plans."
          score={plan.readiness}
          scoreLabel="Goal Readiness"
          onDownloadReport={() => {
            downloadTextReport('ai-career-roadmap.txt', `Career Roadmap — ${goalRole}`, [
              `Target Hourly Rate: $${targetRate}/hr`,
              '',
              '90-Day Roadmap:',
              ...plan.roadmap.map((r) => `- ${r}`),
              '',
              'Recommended Learning:',
              ...plan.learning.map((l) => `- ${l}`),
            ]);
            toast.success('Roadmap Saved', 'Downloaded ai-career-roadmap.txt');
          }}
          controls={
            <form onSubmit={handleGenerate} className="space-y-4">
              <Select
                label="Target Career Track"
                value={goalRole}
                onChange={(e) => setGoalRole(e.target.value)}
                options={[
                  { label: 'Principal Cloud & AI Architect', value: 'Principal Cloud & AI Architect' },
                  { label: 'Staff Full Stack Consultant', value: 'Staff Full Stack Consultant' },
                  { label: 'Lead Mobile Engineering Partner', value: 'Lead Mobile Engineering Partner' },
                  { label: 'Security & Escrow Specialist', value: 'Security & Escrow Specialist' },
                ]}
              />
              <Input
                label="Target Hourly Rate ($ USD)"
                type="number"
                value={targetRate}
                onChange={(e) => setTargetRate(e.target.value)}
              />
              <Button type="submit" variant="primary" className="w-full">
                <Compass className="w-4 h-4" /> Build Personalized Coaching Plan
              </Button>
              <Link to="/freelancer/recommendations" className="block">
                <Button type="button" variant="outline" size="sm" className="w-full">
                  <Sparkles className="w-3.5 h-3.5" /> View Matched Job Opportunities
                </Button>
              </Link>
            </form>
          }
          outputSlot={
            <div className="space-y-5 text-xs sm:text-sm">
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">90-Day Career Roadmap</p>
                {plan.roadmap.map((step) => (
                  <div key={step} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    {step}
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Interview Preparation Prompts</p>
                {plan.interviewPrompts.map((q) => (
                  <p key={q} className="text-xs text-slate-600 dark:text-slate-300">• {q}</p>
                ))}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Priority Learning Modules</p>
                <div className="flex flex-wrap gap-1.5">
                  {plan.learning.map((l) => (
                    <Badge key={l} variant="primary" size="sm">{l}</Badge>
                  ))}
                </div>
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
