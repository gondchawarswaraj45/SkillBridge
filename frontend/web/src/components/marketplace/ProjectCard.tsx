import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Clock,
  DollarSign,
  Share2,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Job } from '@/context/AppContext';

interface ProjectCardProps {
  job: Job;
  isSaved?: boolean;
  onToggleSave?: (jobId: number) => void;
  onApply?: (job: Job) => void;
  onShare?: (job: Job) => void;
  applyLabel?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  job,
  isSaved = false,
  onToggleSave,
  onApply,
  onShare,
  applyLabel = 'Apply Now',
}) => {
  return (
    <Card hoverEffect className="flex flex-col justify-between gap-4 p-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm">
                {job.category}
              </Badge>
              <Badge variant="success" size="sm">
                <Sparkles className="w-3 h-3 mr-1" />
                {job.matchScore}% AI Match
              </Badge>
              <span className="text-[11px] text-slate-400">{job.postedTime}</span>
            </div>

            <Link
              to={`/projects/${job.id}`}
              className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500 transition-colors leading-snug"
            >
              {job.title}
            </Link>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(job.id)}
                aria-label={isSaved ? 'Remove saved project' : 'Save project'}
                title={isSaved ? 'Saved' : 'Save project'}
                className={`p-2 rounded-xl border transition-colors ${
                  isSaved
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-brand-500'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
            {onShare && (
              <button
                type="button"
                onClick={() => onShare(job)}
                aria-label="Share project"
                title="Copy project link"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-brand-500 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          {job.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {job.skills.map((skill) => (
            <Badge key={skill} variant="neutral" size="sm">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-bold">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">{job.budget}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span className="truncate">{job.duration}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span className="truncate">
              {job.clientRating.toFixed(1)} · {job.client}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-accent-500 shrink-0" />
            <span className="truncate">{job.proposals}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <Briefcase className="w-3.5 h-3.5" /> {job.type} · {job.experience}
          </span>
          <div className="flex items-center gap-2">
            <Link to={`/projects/${job.id}`}>
              <Button variant="outline" size="sm">
                View Project
              </Button>
            </Link>
            {onApply ? (
              <Button variant="primary" size="sm" onClick={() => onApply(job)}>
                {applyLabel}
              </Button>
            ) : (
              <Link to={`/projects/${job.id}/apply`}>
                <Button variant="primary" size="sm">
                  {applyLabel}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
