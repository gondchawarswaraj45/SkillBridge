import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Clock,
  Copy,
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
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const MeetingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { meetings, contracts, updateMeetingStatus, currentUser } = useApp();
  const toast = useToast();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const meetingsBase = location.pathname.startsWith('/freelancer')
    ? '/freelancer/meetings'
    : location.pathname.startsWith('/client')
    ? '/client/meetings'
    : '/meetings';

  const meeting = meetings.find((m) => m.id === id) || meetings[0];
  const linkedContract = contracts.find((c) => c.id === meeting?.contractId) || contracts[0];

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newTime, setNewTime] = useState(meeting?.scheduledFor || 'Tomorrow, 2:00 PM');

  if (!meeting) {
    return (
      <DashboardLayout role={role} userName={currentUser.name}>
        <Card className="p-8 text-center">Meeting not found.</Card>
      </DashboardLayout>
    );
  }

  const roomUrl = `${window.location.origin}${meetingsBase}/${meeting.id}/room`;
  const projectUrl =
    role === 'freelancer'
      ? `/freelancer/projects/${linkedContract?.id || 1}`
      : role === 'client'
      ? `/client/projects/${linkedContract?.id || 1}/workspace`
      : `/workspace/${linkedContract?.id || 1}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(roomUrl);
    toast.info('Room Link Copied', roomUrl);
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    meeting.status === 'LIVE'
                      ? 'success'
                      : meeting.status === 'CANCELLED'
                      ? 'danger'
                      : meeting.status === 'ENDED'
                      ? 'neutral'
                      : 'primary'
                  }
                  size="sm"
                >
                  {meeting.status}
                </Badge>
                <span className="text-xs font-mono text-slate-400">Room: {meeting.roomCode}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {meeting.title}
              </h1>
              <p className="text-xs text-slate-500">Meeting ID: {meeting.id}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {meeting.status !== 'CANCELLED' && meeting.status !== 'ENDED' && (
                <Link to={`${meetingsBase}/${meeting.id}/room`}>
                  <Button variant="primary" size="sm" className="gap-1.5">
                    <Video className="w-4 h-4" /> Join Meeting
                  </Button>
                </Link>
              )}
              {(meeting.status === 'ENDED' || meeting.aiSummary) && (
                <Link to={`${meetingsBase}/${meeting.id}/summary`}>
                  <Button variant="secondary" size="sm" className="gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI Summary
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-slate-400 flex items-center gap-1 font-bold uppercase tracking-wider text-[11px]">
                <Users className="w-3.5 h-3.5 text-brand-500" /> Meeting Participants
              </span>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {currentUser.name} &amp; {meeting.participantName}
              </p>
              <p className="text-slate-500">{meeting.participantRole}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-slate-400 flex items-center gap-1 font-bold uppercase tracking-wider text-[11px]">
                <Calendar className="w-3.5 h-3.5 text-amber-500" /> Date &amp; Duration
              </span>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {meeting.scheduledFor}
              </p>
              <p className="text-slate-500">Duration: {meeting.duration || '45 mins'}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <span className="text-slate-400 block font-bold text-[11px]">Meeting Room Link</span>
              <span className="font-mono text-brand-600 dark:text-brand-400 truncate block">{roomUrl}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-1.5 shrink-0">
              <Copy className="w-3.5 h-3.5" /> Copy Link
            </Button>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 flex items-center gap-1 font-bold text-[11px]">
                <Briefcase className="w-3.5 h-3.5 text-brand-500" /> Linked Project Workspace
              </span>
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                {meeting.projectName || linkedContract?.title}
              </p>
            </div>
            <Link to={projectUrl}>
              <Button variant="outline" size="sm">Open Project →</Button>
            </Link>
          </div>

          {meeting.description && (
            <div className="space-y-1 text-xs">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Agenda &amp; Notes</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{meeting.description}</p>
            </div>
          )}

          {meeting.status !== 'ENDED' && meeting.status !== 'CANCELLED' && (
            <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => setRescheduleOpen(true)} className="gap-1.5">
                <Clock className="w-4 h-4" /> Reschedule
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => updateMeetingStatus(meeting.id, 'CANCELLED')}
                className="gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Cancel Meeting
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title="Reschedule Meeting"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMeetingStatus(meeting.id, 'UPCOMING', newTime.trim());
            setRescheduleOpen(false);
          }}
          className="space-y-4"
        >
          <Input label="New Date & Time" value={newTime} onChange={(e) => setNewTime(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRescheduleOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Time</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
