import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Edit3, Eye, Plus, Users } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { useApp, Job } from '@/context/AppContext';
import { saveProjectWizardDraft, DEFAULT_PROJECT_DRAFT } from '@/pages/client/projectDraftStore';

type ClientProjectTab = 'ALL' | 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

export const ClientMyProjectsPage: React.FC = () => {
  const { jobs, proposals, toggleJobStatus } = useApp();
  const [tab, setTab] = useState<ClientProjectTab>('ALL');
  const navigate = useNavigate();

  const matchesTab = (job: Job, t: ClientProjectTab) => {
    if (t === 'ALL') return true;
    if (t === 'CANCELLED') return job.status === 'CANCELLED' || job.status === 'CLOSED';
    return job.status === t;
  };

  const filtered = jobs.filter((j) => matchesTab(j, tab));

  const handleEditJob = (job: Job) => {
    const budgetNums = job.budget.replace(/,/g, '').match(/\d+/g);
    saveProjectWizardDraft({
      ...DEFAULT_PROJECT_DRAFT,
      editingJobId: job.id,
      title: job.title,
      category: job.category,
      projectType: job.type.toLowerCase().includes('hourly') ? 'Hourly' : 'Fixed Price (Escrow)',
      overview: job.description,
      objectives: job.objectives || 'Clean scalable production delivery with weekly checkpoints.',
      detailedRequirements: job.requirements || `Expertise in ${job.skills.join(', ')}`,
      expectedOutcomes: job.expectedOutcomes || 'Production deployment and QA handover.',
      primarySkills: job.skills.slice(0, 4),
      secondarySkills: job.skills.slice(4),
      experienceLevel: (job.experience as 'Entry' | 'Intermediate' | 'Expert') || 'Expert',
      budgetMin: budgetNums ? Number(budgetNums[0]) : 3500,
      budgetMax: budgetNums ? Number(budgetNums[budgetNums.length - 1]) : 5500,
      startDate: job.startDate || DEFAULT_PROJECT_DRAFT.startDate,
      deadline: job.deadline || DEFAULT_PROJECT_DRAFT.deadline,
      estimatedDuration: job.duration || '1-3 months',
    });
    navigate('/client/projects/new');
  };

  const statusBadgeVariant = (status: Job['status']) => {
    if (status === 'OPEN' || status === 'COMPLETED') return 'success';
    if (status === 'IN_PROGRESS') return 'primary';
    if (status === 'DRAFT') return 'warning';
    if (status === 'DISPUTED') return 'danger';
    return 'neutral';
  };

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Projects
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage draft, open, active, completed, cancelled, and disputed project listings.
            </p>
          </div>
          <Link to="/client/projects/new">
            <Button variant="primary">
              <Plus className="w-4 h-4" /> Post New Project
            </Button>
          </Link>
        </div>

        <Tabs
          activeId={tab}
          onChange={(id) => setTab(id as ClientProjectTab)}
          items={[
            { id: 'ALL', label: 'All', count: jobs.length },
            { id: 'DRAFT', label: 'Draft', count: jobs.filter((j) => matchesTab(j, 'DRAFT')).length },
            { id: 'OPEN', label: 'Open', count: jobs.filter((j) => matchesTab(j, 'OPEN')).length },
            { id: 'IN_PROGRESS', label: 'In Progress', count: jobs.filter((j) => matchesTab(j, 'IN_PROGRESS')).length },
            { id: 'COMPLETED', label: 'Completed', count: jobs.filter((j) => matchesTab(j, 'COMPLETED')).length },
            { id: 'CANCELLED', label: 'Cancelled', count: jobs.filter((j) => matchesTab(j, 'CANCELLED')).length },
            { id: 'DISPUTED', label: 'Disputed', count: jobs.filter((j) => matchesTab(j, 'DISPUTED')).length },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title={`No ${tab.toLowerCase()} projects found`}
            description="Create a new brief using the 7-step AI Project Wizard or switch tabs."
            actionLabel="Post New Project"
            onAction={() => navigate('/client/projects/new')}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((job) => {
              const jobProps = proposals.filter((p) => p.jobId === job.id);
              return (
                <Card key={job.id} className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusBadgeVariant(job.status)} size="sm">{job.status}</Badge>
                        <Badge variant="neutral" size="sm">{job.category}</Badge>
                        <span className="text-xs text-slate-400">{job.postedTime}</span>
                      </div>
                      <Link
                        to={`/client/projects/${job.id}`}
                        className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                      >
                        {job.title}
                      </Link>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400">{job.budget}</p>
                      <p className="text-xs text-slate-400">{job.type} · {job.duration}</p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{job.description}</p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-brand-500" /> {jobProps.length || job.proposalsCount || 0} Proposals
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditJob(job)}>
                        <Edit3 className="w-3.5 h-3.5" /> Edit Project
                      </Button>
                      <Link to={`/client/projects/${job.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="w-3.5 h-3.5" /> View Project
                        </Button>
                      </Link>
                      <Link to={`/client/projects/${job.id}/monitoring`}>
                        <Button size="sm" variant="secondary">Monitoring &amp; Control</Button>
                      </Link>
                      <Link to={`/client/projects/${job.id}/proposals`}>
                        <Button size="sm" variant="primary">Manage Proposals</Button>
                      </Link>
                      {job.status === 'OPEN' || job.status === 'CLOSED' ? (
                        <Button size="sm" variant="ghost" onClick={() => toggleJobStatus(job.id)}>
                          {job.status === 'OPEN' ? 'Close' : 'Reopen'}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
