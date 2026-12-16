import React from 'react';
import { Bell, Mail, Smartphone, Briefcase, DollarSign, MessageSquare, Video, Megaphone } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { usePlatform, NotificationPreferencesConfig } from '@/context/PlatformContext';

const PREFERENCE_ROWS: Array<{
  key: keyof NotificationPreferencesConfig;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    key: 'emailNotifications',
    title: 'Email Notifications',
    description: 'Receive daily digests, escrow receipts, and critical contract alerts via email.',
    icon: <Mail className="w-4 h-4 text-brand-500" />,
  },
  {
    key: 'inAppNotifications',
    title: 'In-App Notifications',
    description: 'Real-time header bell alerts and toast indicators inside your workspace.',
    icon: <Smartphone className="w-4 h-4 text-emerald-500" />,
  },
  {
    key: 'projectUpdates',
    title: 'Project & Milestone Updates',
    description: 'Notify when proposals are viewed, milestones funded, or deliverables reviewed.',
    icon: <Briefcase className="w-4 h-4 text-purple-500" />,
  },
  {
    key: 'paymentUpdates',
    title: 'Payment & Escrow Updates',
    description: 'Escrow deposits, milestone payouts, invoice receipts, and withdrawal settlements.',
    icon: <DollarSign className="w-4 h-4 text-amber-500" />,
  },
  {
    key: 'messageAlerts',
    title: 'Direct Message Alerts',
    description: 'Instant notifications when stakeholders message you inside workspace threads.',
    icon: <MessageSquare className="w-4 h-4 text-blue-500" />,
  },
  {
    key: 'meetingReminders',
    title: 'Meeting & Calendar Reminders',
    description: 'Alerts 15 minutes prior to scheduled video calls and milestone deadlines.',
    icon: <Video className="w-4 h-4 text-indigo-500" />,
  },
  {
    key: 'marketingNotifications',
    title: 'Product News & Promotions',
    description: 'Occasional announcements on new AI features and platform enhancements.',
    icon: <Megaphone className="w-4 h-4 text-slate-500" />,
  },
];

export const NotificationSettingsPage: React.FC = () => {
  const { currentUser } = useApp();
  const { notificationPreferences, updateNotificationPreferences } = usePlatform();

  const role: 'freelancer' | 'client' | 'admin' =
    currentUser.role === 'ADMIN'
      ? 'admin'
      : currentUser.role === 'CLIENT'
      ? 'client'
      : 'freelancer';

  const handleToggle = (key: keyof NotificationPreferencesConfig) => {
    updateNotificationPreferences({ [key]: !notificationPreferences[key] });
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <div className="flex items-center gap-2">
            <Badge variant="primary" size="sm">
              <Bell className="w-3.5 h-3.5 mr-1" /> Alert Preferences
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Notification Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure how SkillBridge delivers project, escrow payment, chat, and meeting notifications.
          </p>
        </div>

        <Card className="divide-y divide-slate-100 dark:divide-slate-800 p-0 overflow-hidden">
          {PREFERENCE_ROWS.map((row) => {
            const enabled = notificationPreferences[row.key];
            return (
              <div
                key={row.key}
                className="p-5 flex items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {row.icon}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {row.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {row.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => handleToggle(row.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    enabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </Card>
      </div>
    </DashboardLayout>
  );
};
