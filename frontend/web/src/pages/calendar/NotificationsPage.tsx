import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, CheckCheck, Check, Trash2, ExternalLink, Settings } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform, NotificationCategory } from '@/context/PlatformContext';

type CategoryTab = 'ALL' | NotificationCategory;

const NOTIFICATION_TABS: { key: CategoryTab; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PROJECTS', label: 'Projects' },
  { key: 'PROPOSALS', label: 'Proposals' },
  { key: 'MESSAGES', label: 'Messages' },
  { key: 'PAYMENTS', label: 'Payments' },
  { key: 'MEETINGS', label: 'Meetings' },
  { key: 'SYSTEM', label: 'System' },
];

export const NotificationsPage: React.FC = () => {
  const location = useLocation();
  const { currentUser } = useApp();
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<CategoryTab>('ALL');

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/client')
    ? 'client'
    : location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const filtered = useMemo(
    () =>
      notifications.filter((n) => activeTab === 'ALL' || n.category === activeTab),
    [notifications, activeTab]
  );

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-6 h-6 text-brand-500" /> Notifications Center
              {unreadNotificationsCount > 0 && (
                <Badge variant="danger" size="sm">
                  {unreadNotificationsCount} Unread
                </Badge>
              )}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time alerts across projects, proposals, escrow releases, meetings, and AI career matching.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {unreadNotificationsCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
                <CheckCheck className="w-3.5 h-3.5" /> Mark All as Read
              </Button>
            )}
            <Link to="/settings/notifications">
              <Button variant="primary" size="sm">
                <Settings className="w-3.5 h-3.5" /> Notification Settings
              </Button>
            </Link>
          </div>
        </div>

        {/* 7 Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {NOTIFICATION_TABS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? notifications.length
                : notifications.filter((n) => n.category === tab.key).length;
            return (
              <Button
                key={tab.key}
                size="sm"
                variant={activeTab === tab.key ? 'primary' : 'outline'}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label} ({count})
              </Button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="You are all caught up"
            description="No notifications inside this category right now."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <Card
                key={n.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  !n.read
                    ? 'border-brand-300 dark:border-brand-800 bg-brand-50/30 dark:bg-brand-950/20'
                    : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={!n.read ? 'primary' : 'neutral'} size="sm">
                      {n.category}
                    </Badge>
                    {!n.read && (
                      <Badge variant="danger" size="sm">
                        NEW
                      </Badge>
                    )}
                    <span className="text-[11px] text-slate-400">{n.timestamp}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {n.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{n.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!n.read && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      <Check className="w-3.5 h-3.5" /> Mark as Read
                    </Button>
                  )}
                  {n.link && (
                    <Link to={n.link} onClick={() => markNotificationRead(n.id)}>
                      <Button size="sm" variant="primary">
                        Open Related Page <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => deleteNotification(n.id)}
                    aria-label="Delete notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
