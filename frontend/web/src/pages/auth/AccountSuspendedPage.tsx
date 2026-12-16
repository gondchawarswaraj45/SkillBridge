import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HelpCircle, LogOut, ShieldAlert } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';

export const AccountSuspendedPage: React.FC = () => {
  const { currentUser, logout } = useApp();
  const { sessionUser, clearSession } = useAuth();
  const navigate = useNavigate();

  const reason =
    sessionUser?.suspensionReason ||
    'Your account has been temporarily suspended by Trust & Safety following an automated compliance or policy audit.';

  const handleSignOut = () => {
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
        <Card className="p-8 sm:p-10 text-center space-y-6 border-t-4 border-t-rose-500">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="danger" size="md">Account Suspended</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Access Restricted for {sessionUser?.email || currentUser.email}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {reason}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 text-left space-y-1">
            <p className="font-extrabold text-slate-900 dark:text-white">How to appeal this suspension:</p>
            <p>
              Submit an appeal via SkillBridge Support referencing your account email and contract IDs. Active escrow
              milestones remain safeguarded during review.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/contact">
              <Button variant="primary">
                <HelpCircle className="w-4 h-4" /> Contact Support Appeal Desk
              </Button>
            </Link>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" /> Switch Account
            </Button>
          </div>
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Trust &amp; Governance</p>
    </div>
  );
};
