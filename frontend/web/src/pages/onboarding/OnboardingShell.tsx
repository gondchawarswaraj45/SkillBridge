import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Save } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/context/ToastContext';
import brandMark from '@/assets/skillbridge-mark.png';

export interface OnboardingStepDef {
  step: number;
  label: string;
  route: string;
}

export const FREELANCER_ONBOARDING_STEPS: OnboardingStepDef[] = [
  { step: 1, label: 'Welcome', route: '/freelancer/onboarding/welcome' },
  { step: 2, label: 'Personal', route: '/freelancer/onboarding/personal' },
  { step: 3, label: 'Skills', route: '/freelancer/onboarding/skills' },
  { step: 4, label: 'Experience', route: '/freelancer/onboarding/experience' },
  { step: 5, label: 'Resume', route: '/freelancer/onboarding/resume' },
  { step: 6, label: 'AI Analysis', route: '/freelancer/onboarding/resume-analysis' },
  { step: 7, label: 'Portfolio', route: '/freelancer/onboarding/portfolio' },
  { step: 8, label: 'Socials', route: '/freelancer/onboarding/integrations' },
  { step: 9, label: 'Preferences', route: '/freelancer/onboarding/preferences' },
  { step: 10, label: 'Preview', route: '/freelancer/onboarding/preview' },
];

export const CLIENT_ONBOARDING_STEPS: OnboardingStepDef[] = [
  { step: 1, label: 'Welcome', route: '/client/onboarding/welcome' },
  { step: 2, label: 'Personal', route: '/client/onboarding/personal' },
  { step: 3, label: 'Company', route: '/client/onboarding/company' },
  { step: 4, label: 'Preferences', route: '/client/onboarding/preferences' },
  { step: 5, label: 'Preview', route: '/client/onboarding/preview' },
];

interface OnboardingShellProps {
  role: 'FREELANCER' | 'CLIENT';
  currentStep: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const OnboardingShell: React.FC<OnboardingShellProps> = ({
  role,
  currentStep,
  title,
  subtitle,
  children,
}) => {
  const steps = role === 'CLIENT' ? CLIENT_ONBOARDING_STEPS : FREELANCER_ONBOARDING_STEPS;
  const pct = Math.round((currentStep / steps.length) * 100);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSaveAndExit = () => {
    toast.success('Progress Saved', 'Your onboarding draft is persisted. Resume anytime from your dashboard.');
    navigate(role === 'CLIENT' ? '/client/dashboard' : '/freelancer/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg dark:bg-dark-bg transition-colors">
      {/* Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BackButton />
            <Link to="/" className="flex items-center gap-2">
              <img
                src={brandMark}
                alt="SkillBridge logo"
                className="w-8 h-8 rounded-xl object-cover shadow-soft-sm"
              />
              <span className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                Skill<span className="text-brand-500">Bridge</span>
              </span>
            </Link>
            <Badge variant={role === 'CLIENT' ? 'secondary' : 'primary'} size="sm">
              {role} Onboarding
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={handleSaveAndExit}>
              <Save className="w-3.5 h-3.5" /> Save Draft
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Progress Stepper */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-slate-900 dark:text-white">
              Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.label}
            </span>
            <span className="font-extrabold text-brand-600 dark:text-brand-400">{pct}% Complete</span>
          </div>

          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {steps.map((s) => {
              const isCurrent = s.step === currentStep;
              const isCompleted = s.step < currentStep;
              return (
                <Link
                  key={s.route}
                  to={s.route}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
                    isCurrent
                      ? 'bg-brand-500 text-white border-brand-500'
                      : isCompleted
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <span>{s.step}.</span>
                  )}
                  <span>{s.label}</span>
                </Link>
              );
            })}
          </div>
        </Card>

        {/* Step Content Panel */}
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>

          {children}
        </Card>
      </main>
    </div>
  );
};
