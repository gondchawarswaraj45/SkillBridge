import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  Clock,
  Eye,
  Sparkles,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, MeetingItem } from '@/context/AppContext';
import { cn } from '@/utils/cn';

type TabKey = 'UPCOMING' | 'PREVIOUS' | 'SCHEDULED' | 'REQUESTS';

export const MeetingsHubPage: React.FC = () => {
  const { meetings, updateMeetingStatus, currentUser } = useApp();
  const location = useLocation();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : location.pathname.startsWith('/admin')
    ? 'admin'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const meetingsBase = location.pathname.startsWith('/freelancer')
    ? '/freelancer/meetings'
    : location.pathname.startsWith('/client')
    ? '/client/meetings'
    : '/meetings';

  const [tab, setTab] = useState<TabKey>('UPCOMING');
  const [rescheduleTarget, setRescheduleTarget] = useState<MeetingItem | null>(null);
  const [newTimeText, setNewTimeText] = useState('Tomorrow, 4:30 PM');
  const [cancelTarget, setCancelTarget] = useState<MeetingItem | null>(null);

  const filteredMeetings = useMemo(() => {
    return meetings.filter((m) => {
      if (tab === 'UPCOMING') return m.status === 'LIVE' || m.status === 'UPCOMING';
      if (tab === 'PREVIOUS') return m.status === 'ENDED' || m.status === 'CANCELLED';
      if (tab === 'REQUESTS') return m.requestType === 'REQUEST' && m.status !== 'CANCELLED';
      return (m.requestType || 'SCHEDULED') === 'SCHEDULED' && m.status !== 'CANCELLED';
    });
  }, [meetings, tab]);

  const badgeVariant = (status: MeetingItem['status']) => {
    if (status === 'LIVE') return 'success';
    if (status === 'UPCOMING') return 'primary';
    if (status === 'CANCELLED') return 'danger';
    return 'neutral';
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Video className="w-6 h-6 text-brand-500" /> Video Meetings Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Launch WebRTC architecture syncs, reschedule client walkthroughs, and synthesize AI meeting summaries.
            </p>
          </div>
          <Link to={`${meetingsBase}/schedule`}>
            <Button variant="primary" size="sm" className="gap-1.5 shrink-0">
              <CalendarPlus className="w-4 h-4" /> Schedule Meeting
            </Button>
          </Link>
        </div>

        <Card className="p-3.5 flex flex-wrap gap-2">
          {(
            [
              { id: 'UPCOMING', label: 'Upcoming & Live' },
              { id: 'PREVIOUS', label: 'Previous & Ended' },
              { id: 'SCHEDULED', label: 'Scheduled' },
              { id: 'REQUESTS', label: 'Meeting Requests' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-bold transition-colors',
                tab === t.id
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
            >
              {t.label}
            </button>
          ))}
        </Card>

        {filteredMeetings.length === 0 ? (
          <EmptyState
            icon={<Video className="w-6 h-6" />}
            title="No meetings in this view"
            description="Schedule a new client or specialist video sync to coordinate milestones."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredMeetings.map((m) => (
              <Card key={m.id} className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={badgeVariant(m.status)} size="sm">
                        {m.status === 'LIVE' ? '● LIVE NOW' : m.status}
                      </Badge>
                      {m.requestType === 'REQUEST' && (
                        <Badge variant="warning" size="sm">Request</Badge>
                      )}
                      <span className="text-[11px] font-mono text-slate-400">{m.roomCode}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">{m.duration || '30 mins'}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      <Link to={`${meetingsBase}/${m.id}`} className="hover:text-brand-500 transition-colors">
                        {m.title}
                      </Link>
                    </h3>
                    {m.projectName && (
                      <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                        {m.projectName}
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-brand-500" /> {m.participantName}
                      </span>
                      <span className="text-slate-400">{m.participantRole}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" /> {m.scheduledFor}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Link to={`${meetingsBase}/${m.id}`}>
                      <Button variant="outline" size="sm" className="gap-1">
                        <Eye className="w-3.5 h-3.5" /> Details
                      </Button>
                    </Link>
                    {m.status !== 'ENDED' && m.status !== 'CANCELLED' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setRescheduleTarget(m);
                            setNewTimeText(m.scheduledFor);
                          }}
                          className="gap-1 text-xs"
                        >
                          <Clock className="w-3.5 h-3.5" /> Reschedule
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCancelTarget(m)}
                          className="gap-1 text-xs text-rose-500"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </Button>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {(m.status === 'ENDED' || m.aiSummary) && (
                      <Link to={`${meetingsBase}/${m.id}/summary`}>
                        <Button variant="secondary" size="sm" className="gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" /> AI Summary
                        </Button>
                      </Link>
                    )}
                    {m.status !== 'CANCELLED' && m.status !== 'ENDED' && (
                      <Link to={`${meetingsBase}/${m.id}/room`}>
                        <Button variant="primary" size="sm" className="gap-1.5">
                          <Video className="w-3.5 h-3.5" /> Join Meeting
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule: ${rescheduleTarget?.title || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rescheduleTarget) {
              updateMeetingStatus(rescheduleTarget.id, 'UPCOMING', newTimeText.trim());
              setRescheduleTarget(null);
            }
          }}
          className="space-y-4"
        >
          <Input
            label="New Date & Time Window"
            value={newTimeText}
            onChange={(e) => setNewTimeText(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRescheduleTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm Reschedule</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Scheduled Meeting?"
        description={
          cancelTarget ? `Are you sure you want to cancel "${cancelTarget.title}"?` : ''
        }
        confirmLabel="Cancel Meeting"
        onConfirm={() => {
          if (cancelTarget) {
            updateMeetingStatus(cancelTarget.id, 'CANCELLED');
            setCancelTarget(null);
          }
        }}
      />
    </DashboardLayout>
  );
};
