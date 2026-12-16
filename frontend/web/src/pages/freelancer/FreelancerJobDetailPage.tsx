import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Flag,
  MapPin,
  Paperclip,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const FreelancerJobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { jobs, proposals } = useApp();
  const { savedProjectIds, toggleSavedProject, addNotification } = usePlatform();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState('Suspicious scope terms or policy issue');

  if (!job) {
    return (
      <DashboardLayout role="freelancer">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Project Not Found</p>
          <Link to="/freelancer/jobs">
            <Button>Return to Find Projects</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const isSaved = savedProjectIds.includes(job.id);
  const existingProposal = proposals.find((p) => p.jobId === job.id);
  const similarJobs = jobs.filter((j) => j.id !== job.id).slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(() => {});
    toast.success('Project URL Copied', 'Link copied to clipboard.');
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNotification({
      category: 'SYSTEM',
      title: 'Project Report Submitted',
      description: `Flagged "${job.title}": ${reportNote}`,
      link: '/admin/reports',
    });
    toast.success('Project Reported', 'Submitted to Trust & Safety review.');
    setReportOpen(false);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                  <Button variant="outline" size="sm" onClick={() => toggleSavedProject(job.id)}>
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                    {isSaved ? 'Saved' : 'Save Project'}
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
                  <span className="text-slate-400 block">Duration / Deadline</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-1">
                    <Clock className="w-3.5 h-3.5 text-brand-500" /> {job.duration}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Experience Tier</span>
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
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Full Scope &amp; Deliverables</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill} variant="neutral" size="sm">{skill}</Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Attached Specification Files</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {['Functional_Specs_v2.pdf', 'Milestone_Plan.docx'].map((file) => (
                    <div
                      key={file}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span className="truncate">{file}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                {existingProposal ? (
                  <Button variant="secondary" onClick={() => navigate(`/freelancer/proposals/${existingProposal.id}`)}>
                    <CheckCircle2 className="w-4 h-4" /> View Submitted Proposal ({existingProposal.id})
                  </Button>
                ) : (
                  <Button variant="primary" size="lg" onClick={() => navigate(`/freelancer/jobs/${job.id}/apply`)}>
                    Submit Proposal
                  </Button>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Client Information</h2>
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Verified
                </Badge>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">{job.client}</p>
              <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {job.clientCountry}
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {job.clientRating.toFixed(1)} Average Rating
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Historical Escrow Volume: <strong className="text-slate-900 dark:text-white">{job.clientSpent}</strong>
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Similar Projects</h2>
              <div className="space-y-2.5">
                {similarJobs.map((sim) => (
                  <Link
                    key={sim.id}
                    to={`/freelancer/jobs/${sim.id}`}
                    className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-colors"
                  >
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">{sim.title}</p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">{sim.budget}</p>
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
        title="Report Project Listing"
        description="Alert Trust & Safety administrators about this brief."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <textarea
            rows={4}
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Submit Report</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
