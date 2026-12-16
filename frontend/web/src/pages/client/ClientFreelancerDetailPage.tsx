import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CalendarPlus,
  ExternalLink,
  FolderGit2,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const ClientFreelancerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { freelancers, jobs, inviteFreelancer, scheduleMeeting } = useApp();
  const { savedFreelancerIds, toggleSavedFreelancer } = usePlatform();

  const talent = freelancers.find((f) => String(f.id) === id) || freelancers[0];
  const isSaved = savedFreelancerIds.includes(talent.id);

  const [hireModal, setHireModal] = useState(false);
  const [meetingModal, setMeetingModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(jobs[0]?.title || 'New Contract');
  const [inviteNote, setInviteNote] = useState(
    `Hi ${talent.name}, we would love to bring you onboard for our next engineering milestone.`
  );
  const [meetingTitle, setMeetingTitle] = useState(`Architecture Discovery with ${talent.name}`);
  const [meetingDate, setMeetingDate] = useState('Tomorrow, 4:00 PM UTC');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteFreelancer(talent.id, selectedJob, inviteNote);
    setHireModal(false);
  };

  const handleRequestMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleMeeting(meetingTitle, talent.name, meetingDate);
    setMeetingModal(false);
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-5xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="flex items-center gap-4">
              <Avatar
                name={talent.name}
                size="xl"
                status={talent.availability === 'AVAILABLE' ? 'online' : 'busy'}
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{talent.name}</h1>
                  {talent.verified && (
                    <Badge variant="success" size="sm">
                      <ShieldCheck className="w-3 h-3 mr-1" /> Identity Verified
                    </Badge>
                  )}
                  <Badge variant="primary" size="sm">
                    <Sparkles className="w-3 h-3 mr-1" /> {talent.matchScore}% Match
                  </Badge>
                </div>
                <p className="text-sm font-bold text-brand-600 dark:text-brand-400">{talent.title}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {talent.location}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {talent.rating.toFixed(2)} ({talent.reviewsCount} reviews)
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{talent.rateLabel}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" onClick={() => setHireModal(true)}>
                <Send className="w-3.5 h-3.5" /> Hire Freelancer
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/client/messages')}>
                <MessageSquare className="w-3.5 h-3.5" /> Send Message
              </Button>
              <Button variant="outline" size="sm" onClick={() => setMeetingModal(true)}>
                <CalendarPlus className="w-3.5 h-3.5" /> Request Meeting
              </Button>
              <Button variant="outline" size="sm" onClick={() => toggleSavedFreelancer(talent.id)}>
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                {isSaved ? 'Saved' : 'Save Freelancer'}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              About Candidate
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{talent.bio}</p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Verified Technical Stack ({talent.experienceYears} yrs exp · {talent.earned} earned)
            </h2>
            <div className="flex flex-wrap gap-2">
              {talent.skills.map((s) => (
                <Badge key={s} variant="primary" size="sm">{s}</Badge>
              ))}
            </div>
          </div>

          <div id="portfolio-section" className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-brand-500" /> View Portfolio ({talent.portfolio.length})
              </h2>
              <Link to={`/client/freelancers/compare?ids=${talent.id}`} className="text-xs font-bold text-brand-500 hover:underline">
                Compare Side-by-Side →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {talent.portfolio.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
                    <a href={item.url} target="_blank" rel="noreferrer" className="text-brand-500">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
              <Briefcase className="w-4 h-4 text-emerald-500" /> Availability: {talent.availability}
            </span>
            <Link to="/client/meetings" className="font-bold text-brand-500 hover:underline">
              Open Video Meetings Room →
            </Link>
          </div>
        </Card>
      </div>

      <Modal isOpen={hireModal} onClose={() => setHireModal(false)} title={`Invite ${talent.name}`}>
        <form onSubmit={handleInvite} className="space-y-4">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.title}>{j.title}</option>
            ))}
          </select>
          <textarea
            rows={4}
            value={inviteNote}
            onChange={(e) => setInviteNote(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setHireModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Send Hiring Invitation</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={meetingModal} onClose={() => setMeetingModal(false)} title={`Request Video Meeting with ${talent.name}`}>
        <form onSubmit={handleRequestMeeting} className="space-y-4">
          <Input label="Meeting Agenda Title" value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} required />
          <Input label="Proposed Time Slot" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setMeetingModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm Meeting Invite</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
