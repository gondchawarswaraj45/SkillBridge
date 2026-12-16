import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';

export const AuthSuccessPage: React.FC = () => {
  const { currentUser } = useApp();

  const isClient = currentUser.role === 'CLIENT';
  const onboardingRoute = isClient
    ? '/client/onboarding/welcome'
    : '/freelancer/onboarding/welcome';
  const dashboardRoute = isClient ? '/client/dashboard' : '/freelancer/dashboard';

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-10 bg-surface-bg dark:bg-dark-bg transition-colors">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <BackButton />
        <ThemeToggle />
      </div>

      <div className="max-w-lg w-full mx-auto my-8">
        <Card className="p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="success" size="md">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Account Verified
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Registration Successful!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Welcome to SkillBridge, <span className="font-bold">{currentUser.name}</span>. Your{' '}
              <span className="font-bold">{currentUser.role}</span> email is verified and ready for guided onboarding.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Link to={onboardingRoute}>
              <Button variant="primary" size="lg" className="w-full">
                Proceed to Guided Onboarding <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to={dashboardRoute}>
              <Button variant="outline" size="sm" className="w-full">
                Go Directly to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Identity Verified</p>
    </div>
  );
};
