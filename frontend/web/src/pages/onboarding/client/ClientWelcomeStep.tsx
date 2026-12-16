import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const clientHighlights = [
  {
    title: 'Organization Identity',
    desc: 'Build credibility with verified company metadata, website, industry, and location.',
    icon: <Building2 className="w-5 h-5 text-accent-500" />,
  },
  {
    title: 'AI Candidate Preferences',
    desc: 'Pre-configure preferred skills, budgets, and categories so talent matches calibrate immediately.',
    icon: <Users className="w-5 h-5 text-brand-500" />,
  },
  {
    title: 'Milestone Escrow Ready',
    desc: 'Publish projects faster with milestone templates, Kanban sprints, and escrow controls.',
    icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
  },
];

export const ClientWelcomeStep: React.FC = () => {
  const navigate = useNavigate();

  return (
    <OnboardingShell
      role="CLIENT"
      currentStep={1}
      title="Welcome to SkillBridge. Let's configure your hiring workspace."
      subtitle="Set up your organization profile and engineering preferences in 5 guided steps before posting your first project."
    >
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-accent-50 to-brand-50/70 dark:from-slate-800/80 dark:to-slate-900 border border-accent-200/60 dark:border-slate-700 space-y-3">
          <Badge variant="secondary" size="md">
            <Briefcase className="w-3.5 h-3.5 mr-1" /> 5-Step Client Onboarding
          </Badge>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl">
            Complete profiles attract 3x higher proposal quality from principal freelancers. Your onboarding progress is
            saved automatically on every step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {clientHighlights.map((item) => (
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
            <CheckCircle2 className="w-4 h-4" /> Saves automatically as you progress
          </span>
          <Button size="lg" variant="secondary" onClick={() => navigate('/client/onboarding/personal')}>
            Get Started <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
