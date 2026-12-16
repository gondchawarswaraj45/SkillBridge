import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarPlus, Clock, Video } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';

export const ScheduleMeetingPage: React.FC = () => {
  const { contracts, freelancers, scheduleMeeting, currentUser } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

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

  const [title, setTitle] = useState('Sprint Deliverable & Milestone Architecture Sync');
  const [participant, setParticipant] = useState(
    role === 'client' ? contracts[0]?.freelancerName || freelancers[0]?.name || 'Swaraj Gondchawar' : contracts[0]?.clientName || 'Marcus Vance'
  );
  const [contractId, setContractId] = useState<number>(contracts[0]?.id || 1);
  const [date, setDate] = useState('2026-12-18');
  const [startTime, setStartTime] = useState('15:00');
  const [duration, setDuration] = useState('45 mins');
  const [description, setDescription] = useState(
    'Review implementation progress, integration test reports, and upcoming milestone acceptance steps.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const selectedContract = contracts.find((c) => c.id === contractId);
    const id = scheduleMeeting(
      title.trim(),
      participant.trim(),
      `${date} · ${startTime}`,
      {
        contractId,
        projectName: selectedContract?.title || 'SkillBridge Workspace',
        date,
        startTime,
        duration,
        description,
        requestType: 'SCHEDULED',
      }
    );
    navigate(`${meetingsBase}/${id}`);
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <CalendarPlus className="w-6 h-6 text-brand-500" /> Schedule Video Meeting
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Book a recorded sync tied directly to a project contract and generate an instant WebRTC room code.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Meeting Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Participant Name"
                value={participant}
                onChange={(e) => setParticipant(e.target.value)}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Related Project / Contract
                </label>
                <select
                  value={contractId}
                  onChange={(e) => setContractId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {contracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.id} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              <Input label="Start Time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="15 mins">15 mins</option>
                  <option value="30 mins">30 mins</option>
                  <option value="45 mins">45 mins</option>
                  <option value="60 mins">60 mins</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Meeting Description &amp; Agenda
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-500" /> AI summary unlocks automatically when call ends
              </span>
              <div className="flex gap-2.5">
                <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="gap-1.5">
                  <Video className="w-4 h-4" /> Schedule Meeting
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
