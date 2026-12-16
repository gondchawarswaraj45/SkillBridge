import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const PublicFreelancerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { freelancers, jobs, inviteFreelancer, isAuthenticated, currentUser } = useApp();
  const { savedFreelancerIds, toggleSavedFreelancer } = usePlatform();

  const talent = freelancers.find((f) => String(f.id) === id) || freelancers[0];
  const isHireRoute = location.pathname.includes('/hire/');
  const isSaved = savedFreelancerIds.includes(talent.id);

  const [hireModalOpen, setHireModalOpen] = useState(isHireRoute);
  const [selectedProject, setSelectedProject] = useState(jobs[0]?.title || 'New Contract');
  const [message, setMessage] = useState(
    `Hi ${talent.name}, we reviewed your portfolio and would like to invite you to collaborate on our upcoming milestone project.`
  );

  const experienceHistory = [
    {
      role: talent.title,
      org: 'Independent Enterprise Consultant',
      period: `${Math.max(2020, 2026 - talent.experienceYears)} – Present`,
      summary: `Delivered production engagements in ${talent.skills.slice(0, 3).join(', ')} with verified milestone delivery.`,
    },
    {
      role: 'Senior Software Specialist',
      org: 'CloudScale Systems',
      period: `${Math.max(2017, 2023 - talent.experienceYears)} – 2023`,
      summary: 'Led architecture modernization, automated test pipelines, and API SLA improvements.',
    },
  ];

  const reviewsList = [
    {
      id: 'rev-1',
      client: 'Apex Financial Labs',
      rating: talent.rating,
      date: '2 weeks ago',
      comment: `${talent.name} delivered clean, maintainable architecture ahead of milestone deadlines and communicated proactively in weekly syncs.`,
    },
    {
      id: 'rev-2',
      client: 'HealthPulse AI',
      rating: 4.9,
      date: '1 month ago',
      comment: 'Exceptional technical depth and seamless responsiveness across requirements clarification.',
    },
  ];

  const handleHireAction = () => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Sign in with a Client account to hire freelancers.');
      navigate('/login');
      return;
    }
    if (currentUser.role === 'FREELANCER') {
      toast.info('Client Role Required', 'Switch to a Client role in your dashboard to initiate hiring.');
      return;
    }
    setHireModalOpen(true);
  };

  const handleSendMessage = () => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Sign in to start a direct conversation.');
      navigate('/login');
      return;
    }
    navigate('/messages');
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Sign in to save freelancer profiles.');
      navigate('/login');
      return;
    }
    toggleSavedFreelancer(talent.id);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    toast.success('Profile Link Copied', `${talent.name}'s public URL is ready to share.`);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteFreelancer(talent.id, selectedProject, message);
    setHireModalOpen(false);
    navigate('/client/dashboard');
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <BackButton />

        {/* Profile Hero Card */}
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Avatar
                name={talent.name}
                size="xl"
                status={talent.availability === 'AVAILABLE' ? 'online' : 'busy'}
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {talent.name}
                  </h1>
                  {talent.verified && (
                    <Badge variant="success" size="sm">
                      <ShieldCheck className="w-3 h-3 mr-1" /> Identity Verified
                    </Badge>
                  )}
                  <Badge variant="primary" size="sm">
                    <Sparkles className="w-3 h-3 mr-1" /> {talent.matchScore}% Match
                  </Badge>
                </div>
                <p className="text-sm sm:text-base font-bold text-brand-600 dark:text-brand-400">
                  {talent.title}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {talent.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {talent.rating.toFixed(2)} ({talent.reviewsCount} reviews)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {talent.availability}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-slate-900 dark:text-white">
                    {talent.rateLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={handleHireAction}>
                <Send className="w-4 h-4" /> Hire Freelancer
              </Button>
              <Button variant="outline" onClick={handleSendMessage}>
                <MessageSquare className="w-4 h-4" /> Send Message
              </Button>
              <Button variant="outline" onClick={handleSave}>
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                {isSaved ? 'Saved' : 'Save Profile'}
              </Button>
              <Button variant="ghost" onClick={handleShare} aria-label="Share Profile">
                <Share2 className="w-4 h-4" /> Share
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 hover:text-brand-500"
            >
              <Github className="w-4 h-4" /> GitHub Profile <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 hover:text-brand-500"
            >
              <Linkedin className="w-4 h-4" /> LinkedIn Profile <ExternalLink className="w-3 h-3" />
            </a>
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Briefcase className="w-4 h-4 text-emerald-500" /> {talent.earned} earned on platform
            </span>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">About</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{talent.bio}</p>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Verified Portfolio</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {talent.portfolio.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-500 hover:underline shrink-0"
                        aria-label={`Inspect ${item.title}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.summary}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Experience &amp; Completed Work</h2>
              <div className="space-y-4">
                {experienceHistory.map((exp) => (
                  <div key={exp.role} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{exp.role}</h3>
                      <Badge variant="neutral" size="sm">{exp.period}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">{exp.org}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{exp.summary}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Client Ratings &amp; Reviews</h2>
              <div className="space-y-4">
                {reviewsList.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">{rev.client}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" /> {rev.rating.toFixed(1)} ·{' '}
                        <span className="text-slate-400 font-medium">{rev.date}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Side Column */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Technical Skills</h2>
              <div className="flex flex-wrap gap-2">
                {talent.skills.map((skill) => (
                  <Badge key={skill} variant="primary" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-brand-500" /> Education &amp; Credentials
              </h2>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">B.E. / B.Tech Computer Engineering</p>
                  <p className="text-slate-500 dark:text-slate-400">Distributed Systems &amp; AI Track</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-500" /> Verified Certifications
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> SkillBridge Identity &amp; Stack Verified
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Cloud Architecture &amp; Security Audit
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Modal
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
        title={`Hire ${talent.name}`}
        description="Select a project scope and send an official milestone invitation."
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Project Title</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.title}>
                  {j.title} ({j.budget})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Invitation Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setHireModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Send className="w-3.5 h-3.5" /> Confirm &amp; Invite
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
};
