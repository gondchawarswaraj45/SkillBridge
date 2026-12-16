import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileCheck, FolderGit2, ShieldCheck, Sparkles } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const highlights = [
  {
    title: 'AI Resume & Skill Extraction',
    desc: 'Receive a readiness score (0–100) and highlight high-demand skills clients search for.',
    icon: <FileCheck className="w-5 h-5 text-brand-500" />,
  },
  {
    title: 'Showcase Portfolio Proof',
    desc: 'Import GitHub repositories or add live project case studies to prove engineering depth.',
    icon: <FolderGit2 className="w-5 h-5 text-accent-500" />,
  },
  {
    title: 'Protected Milestone Payouts',
    desc: 'Verify your identity preferences and get matched immediately to escrow-backed contracts.',
    icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
  },
];

export const WelcomeStep: React.FC = () => {
  const navigate = useNavigate();

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={1}
      title="Welcome to SkillBridge. Let's build your professional identity."
      subtitle="Complete your guided profile setup so AI matching and top clients find your strongest work immediately."
    >
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50/70 dark:from-slate-800/80 dark:to-slate-900 border border-brand-200/60 dark:border-slate-700 space-y-3">
          <Badge variant="primary" size="md">
            <Sparkles className="w-3.5 h-3.5 mr-1" /> 10-Step Guided Profile Setup
          </Badge>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl">
            Instead of landing on an empty dashboard, SkillBridge walks you through personal details, stack curation,
            experience history, AI resume scoring, portfolio case studies, and preferred rates. Your progress saves
            automatically at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center">
                {item.icon}
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> Auto-saves progress across browser refreshes
          </span>
          <Button size="lg" onClick={() => navigate('/freelancer/onboarding/personal')}>
            Get Started <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
