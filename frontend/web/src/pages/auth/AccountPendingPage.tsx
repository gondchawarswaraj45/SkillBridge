import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, HelpCircle, LogOut, MailCheck } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';

export const AccountPendingPage: React.FC = () => {
  const { currentUser, logout } = useApp();
  const { sessionUser, clearSession } = useAuth();
  const navigate = useNavigate();

  const handleSwitchAccount = () => {
    logout();
    clearSession();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-10 bg-surface-bg dark:bg-dark-bg transition-colors">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <BackButton />
        <ThemeToggle />
      </div>

      <div className="max-w-lg w-full mx-auto my-8">
        <Card className="p-8 sm:p-10 text-center space-y-6 border-t-4 border-t-amber-500">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="warning" size="md">Verification Pending</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Your Account is Under Verification
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Account <span className="font-bold">{sessionUser?.email || currentUser.email}</span> requires email or
              administrator verification before accessing full marketplace transactions.
            </p>
          </div>

          <div className="space-y-2 text-left text-xs">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> Step 1: Account Created
            </div>
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center gap-2.5 text-amber-800 dark:text-amber-200 font-semibold">
              <Clock className="w-4 h-4 shrink-0" /> Step 2: Email OTP &amp; Identity Review In Progress
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/verify-email">
              <Button variant="primary">
                <MailCheck className="w-4 h-4" /> Verify Email OTP
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline">
                <HelpCircle className="w-4 h-4" /> Contact Support
              </Button>
            </Link>
            <Button variant="ghost" onClick={handleSwitchAccount}>
              <LogOut className="w-4 h-4" /> Switch Account
            </Button>
          </div>
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Identity Compliance</p>
    </div>
  );
};
