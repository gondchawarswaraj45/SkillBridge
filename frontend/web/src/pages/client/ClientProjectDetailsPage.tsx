import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  Power,
  Trash2,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { DEFAULT_PROJECT_DRAFT, saveProjectWizardDraft } from '@/pages/client/projectDraftStore';

export const ClientProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { jobs, proposals, contracts, milestones, toggleJobStatus, deleteJob } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];

  if (!job) {
    return (
      <DashboardLayout role="client">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Project Not Found</p>
          <Link to="/client/projects">
            <Button>Back to My Projects</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const jobProposals = proposals.filter((p) => p.jobId === job.id);
  const matchingContract = contracts.find((c) => c.title === job.title) || contracts[0];

  const handleEdit = () => {
    const budgetNums = job.budget.replace(/,/g, '').match(/\d+/g);
    saveProjectWizardDraft({
      ...DEFAULT_PROJECT_DRAFT,
      editingJobId: job.id,
      title: job.title,
      category: job.category,
      projectType: job.type.toLowerCase().includes('hourly') ? 'Hourly' : 'Fixed Price (Escrow)',
      overview: job.description,
      primarySkills: job.skills.slice(0, 4),
      secondarySkills: job.skills.slice(4),
      experienceLevel: (job.experience as 'Entry' | 'Intermediate' | 'Expert') || 'Expert',
      budgetMin: budgetNums ? Number(budgetNums[0]) : 3500,
      budgetMax: budgetNums ? Number(budgetNums[budgetNums.length - 1]) : 5500,
      estimatedDuration: job.duration || '1-3 months',
    });
    navigate('/client/projects/new');
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Edit3 className="w-3.5 h-3.5" /> Edit Project
            </Button>
            <Button variant="outline" size="sm" onClick={() => toggleJobStatus(job.id)}>
              <Power className="w-3.5 h-3.5" /> {job.status === 'OPEN' ? 'Close Project' : 'Reopen Project'}
            </Button>
            <Link to={`/client/projects/${job.id}/proposals`}>
              <Button variant="secondary" size="sm">
                <Users className="w-3.5 h-3.5" /> Manage Proposals ({jobProposals.length})
              </Button>
            </Link>
            <Link to={`/workspace/${matchingContract?.id || 1}`}>
              <Button variant="primary" size="sm">View Workspace</Button>
            </Link>
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="w-3.5 h-3.5" /> Delete {job.status === 'DRAFT' ? 'Draft' : 'Project'}
            </Button>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={job.status === 'OPEN' ? 'success' : 'neutral'} size="sm">{job.status}</Badge>
              <Badge variant="primary" size="sm">{job.category}</Badge>
              <span className="text-xs text-slate-400">Posted {job.postedTime}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{job.title}</h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-slate-400 block">Budget</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                <DollarSign className="w-3.5 h-3.5" /> {job.budget}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-slate-400 block">Deadline / Duration</span>
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 mt-1">
                <Clock className="w-3.5 h-3.5 text-brand-500" /> {job.deadline || job.duration}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-slate-400 block">Proposals Received</span>
              <span className="font-bold text-slate-900 dark:text-white mt-1 block">{jobProposals.length} Active Bids</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-slate-400 block">Hired Specialist</span>
              <span className="font-bold text-slate-900 dark:text-white mt-1 block">
                {matchingContract?.freelancerName || 'Pending Selection'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase text-slate-500">Description &amp; Scope</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase text-slate-500">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((s) => (
                <Badge key={s} variant="neutral" size="sm">{s}</Badge>
              ))}
            </div>
          </div>

          {matchingContract && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-brand-500" /> Contract Progress &amp; Payment Escrow
                </span>
                <Badge variant="success" size="sm">
                  {matchingContract.progress}% Complete · ${matchingContract.escrowLocked.toLocaleString()} Escrowed
                </Badge>
              </div>
              <div className="space-y-2">
                {milestones.slice(0, 3).map((m) => (
                  <div key={m.num} className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${m.status === 'COMPLETED' ? 'text-emerald-500' : 'text-slate-400'}`} />
                      Milestone {m.num}: {m.title}
                    </span>
                    <span className="font-bold">${m.amount.toLocaleString()} ({m.status})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete Project Listing?"
        description="Are you sure you want to remove this project from SkillBridge?"
        confirmLabel="Delete Project"
        variant="danger"
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteJob(job.id);
          setConfirmDelete(false);
          navigate('/client/projects');
        }}
      />
    </DashboardLayout>
  );
};
