import React, { useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Flag,
  MapPin,
  Paperclip,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { proposalSubmitSchema } from '@skillbridge/shared';

export const PublicProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { jobs, proposals, submitProposal, isAuthenticated, currentUser } = useApp();
  const { savedProjectIds, toggleSavedProject, addNotification } = usePlatform();

  const isApplyRoute = location.pathname.endsWith('/apply');
  const job = jobs.find((j) => String(j.id) === id) || jobs[0];

  const [showApplyForm, setShowApplyForm] = useState(isApplyRoute);
  const [proposedBudget, setProposedBudget] = useState('4800');
  const [duration, setDuration] = useState(job?.duration || '1-3 months');
  const [coverLetter, setCoverLetter] = useState(
    job
      ? `Hello ${job.client} team,\n\nI am excited to deliver "${job.title}". With hands-on expertise in ${job.skills.slice(0, 3).join(', ')}, I can structure clean milestone deliverables and weekly architecture reviews.`
      : ''
  );
  const [error, setError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspicious off-platform payment request or vague scope');

  if (!job) {
    return (
      <PublicLayout>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Project Not Found</h2>
          <Link to="/projects">
            <Button variant="primary">Browse Projects</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const alreadyApplied = proposals.some((p) => p.jobId === job.id);
  const isSaved = savedProjectIds.includes(job.id);
  const similarProjects = jobs.filter((j) => j.id !== job.id).slice(0, 3);

  const projectAttachments = [
    { name: 'System_Architecture_Brief.pdf', size: '1.4 MB' },
    { name: 'Milestone_Acceptance_Checklist.docx', size: '420 KB' },
  ];

  const projectRequirements = [
    `Strong production experience in ${job.skills.slice(0, 3).join(', ')}`,
    'Commitment to milestone-based deliverables & sprint demos',
    'Clean documentation, test coverage, and handover notes',
  ];

  const handleToggleApply = () => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Please log in as a Freelancer to apply.');
      navigate('/login');
      return;
    }
    if (currentUser.role === 'CLIENT') {
      toast.info('Freelancer Account Needed', 'Switch to a Freelancer account to submit proposals.');
      return;
    }
    setShowApplyForm((v) => !v);
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Please log in to save projects.');
      navigate('/login');
      return;
    }
    toggleSavedProject(job.id);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    toast.success('Project URL Copied', 'Link copied to clipboard.');
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNotification({
      category: 'SYSTEM',
      title: 'Project Report Submitted',
      description: `Flagged "${job.title}" for Trust & Safety review (${reportReason}).`,
      link: '/admin/reports',
    });
    toast.success('Report Submitted', 'Our Trust & Safety team has logged this project review.');
    setReportOpen(false);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = proposalSubmitSchema.safeParse({
      jobId: String(job.id),
      coverLetter,
      proposedBudget: Number(proposedBudget),
      estimatedDays: 30,
    });
    if (!result.success) {
      setError(result.error.errors[0]?.message || 'Invalid proposal details.');
      return;
    }
    submitProposal(job.id, coverLetter, Number(proposedBudget), duration);
    navigate('/freelancer/proposals');
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <BackButton />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary" size="sm">{job.category}</Badge>
                  <Badge variant="success" size="sm">
                    <Sparkles className="w-3 h-3 mr-1" /> {job.matchScore}% AI Match
                  </Badge>
                  <span className="text-xs text-slate-400">Posted {job.postedTime}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleSave}>
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleShare}>
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                    <Flag className="w-3.5 h-3.5 text-rose-500" /> Report
                  </Button>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {job.title}
              </h1>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">Budget</span>
                  <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1 mt-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> {job.budget}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Timeline</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-1">
                    <Clock className="w-3.5 h-3.5 text-brand-500" /> {job.duration}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Experience</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-1">
                    <Briefcase className="w-3.5 h-3.5 text-accent-500" /> {job.experience}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Proposals</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-1">
                    <Users className="w-3.5 h-3.5 text-indigo-500" /> {job.proposals}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Project Scope</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill} variant="neutral" size="sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Project Requirements</h2>
                <ul className="space-y-2">
                  {projectRequirements.map((req) => (
                    <li key={req} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Project Attachments</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {projectAttachments.map((file) => (
                    <div
                      key={file.name}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 truncate">
                        <Paperclip className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </span>
                      <span className="text-slate-400 shrink-0 ml-2">{file.size}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                {alreadyApplied ? (
                  <Badge variant="success" size="md">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Proposal Already Submitted
                  </Badge>
                ) : (
                  <Button variant="primary" size="lg" onClick={handleToggleApply}>
                    {showApplyForm ? 'Hide Application Form' : 'Apply for Project'}
                  </Button>
                )}
              </div>
            </Card>

            {showApplyForm && !alreadyApplied && (
              <Card className="p-6 sm:p-8 space-y-5 border-2 border-brand-500/40">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-500" /> Submit Your Proposal
                </h2>
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-600 dark:text-rose-400">
                    {error}
                  </div>
                )}
                <form onSubmit={handleApply} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Proposed Total ($ USD)"
                      type="number"
                      value={proposedBudget}
                      onChange={(e) => setProposedBudget(e.target.value)}
                      required
                    />
                    <Input
                      label="Estimated Duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Cover Letter &amp; Architecture Approach
                    </label>
                    <textarea
                      rows={5}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setShowApplyForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Submit Proposal</Button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          {/* Right Sidebar: Client Info & Similar Projects */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">About the Client</h2>
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Payment Verified
                </Badge>
              </div>
              <div className="space-y-2 text-xs">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{job.client}</p>
                <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {job.clientCountry}
                </p>
                <p className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {job.clientRating.toFixed(1)} Client Rating
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Total Escrow Spent: <span className="font-extrabold">{job.clientSpent}</span>
                </p>
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Similar Projects</h2>
              <div className="space-y-3">
                {similarProjects.map((sim) => (
                  <Link
                    key={sim.id}
                    to={`/projects/${sim.id}`}
                    className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-colors space-y-1"
                  >
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">{sim.title}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{sim.category}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{sim.budget}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Project"
        description="Submit a Trust & Safety report for moderator inspection."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Reason</label>
            <textarea
              rows={4}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
};
