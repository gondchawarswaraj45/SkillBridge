import React from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { CalendarWidget } from '@/components/communication/CalendarWidget';
import { useApp } from '@/context/AppContext';

export const CalendarPage: React.FC = () => {
  const { currentUser } = useApp();
  const location = useLocation();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/client')
    ? 'client'
    : location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-brand-500" /> Schedule &amp; Deadlines Calendar
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track project milestones, task deadlines, escrow payout dates, and scheduled video syncs across Day, Week, and Month views.
          </p>
        </div>

        <CalendarWidget />
      </div>
    </DashboardLayout>
  );
};
