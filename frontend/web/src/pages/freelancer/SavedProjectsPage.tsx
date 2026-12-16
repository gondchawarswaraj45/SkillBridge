import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkMinus, Briefcase, DollarSign, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const SavedProjectsPage: React.FC = () => {
  const { jobs } = useApp();
  const { savedProjectIds, toggleSavedProject } = usePlatform();

  const savedJobs = jobs.filter((j) => savedProjectIds.includes(j.id));

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-brand-500" /> Saved Projects ({savedJobs.length})
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review your bookmarked briefs and launch tailored milestone proposals when ready.
            </p>
          </div>
          <Link to="/freelancer/jobs">
            <Button variant="primary" size="sm">Browse More Projects</Button>
          </Link>
        </div>

        {savedJobs.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="No Saved Projects Yet"
            description="Bookmark interesting client briefs while browsing so you can prepare strong AI-assisted bids later."
            actionLabel="Find Projects"
            onAction={() => {
              window.location.href = '/freelancer/jobs';
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedJobs.map((job) => (
              <Card key={job.id} hoverEffect className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="primary" size="sm">{job.category}</Badge>
                    <Badge variant="success" size="sm">
                      <Sparkles className="w-3 h-3 mr-1" /> {job.matchScore}% Match
                    </Badge>
                  </div>
                  <Link
                    to={`/freelancer/jobs/${job.id}`}
                    className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                  >
                    {job.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {job.client} · {job.duration} · {job.proposals}
                  </p>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <DollarSign className="w-4 h-4" /> {job.budget}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button size="sm" variant="ghost" onClick={() => toggleSavedProject(job.id)}>
                    <BookmarkMinus className="w-3.5 h-3.5 text-rose-500" /> Remove Bookmark
                  </Button>
                  <div className="flex gap-2">
                    <Link to={`/freelancer/jobs/${job.id}`}>
                      <Button size="sm" variant="outline">View Project</Button>
                    </Link>
                    <Link to={`/freelancer/jobs/${job.id}/apply`}>
                      <Button size="sm" variant="primary">Apply</Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
