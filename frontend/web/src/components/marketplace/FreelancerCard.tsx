import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  FolderGit2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import type { FreelancerDirectoryItem } from '@/context/AppContext';

interface FreelancerCardProps {
  freelancer: FreelancerDirectoryItem;
  isSaved?: boolean;
  onToggleSave?: (id: number) => void;
  onHire?: (freelancer: FreelancerDirectoryItem) => void;
  hireHref?: string;
}

const availabilityBadge = (status: FreelancerDirectoryItem['availability']) => {
  if (status === 'AVAILABLE') return { label: 'Available Now', variant: 'success' as const };
  if (status === 'BUSY') return { label: 'Limited Capacity', variant: 'warning' as const };
  return { label: 'Booked', variant: 'neutral' as const };
};

export const FreelancerCard: React.FC<FreelancerCardProps> = ({
  freelancer,
  isSaved = false,
  onToggleSave,
  onHire,
  hireHref,
}) => {
  const avail = availabilityBadge(freelancer.availability);

  return (
    <Card hoverEffect className="flex flex-col justify-between gap-4 p-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={freelancer.name}
              size="lg"
              status={freelancer.availability === 'AVAILABLE' ? 'online' : 'busy'}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/freelancers/${freelancer.id}`}
                  className="text-base font-extrabold text-slate-900 dark:text-white hover:text-brand-500 truncate"
                >
                  {freelancer.name}
                </Link>
                {freelancer.verified && (
                  <Badge variant="success" size="sm">
                    <ShieldCheck className="w-3 h-3 mr-0.5" /> Verified
                  </Badge>
                )}
              </div>
              <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 truncate">
                {freelancer.title}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {freelancer.location}
                </span>
                <span>·</span>
                <span>{freelancer.experienceYears} yrs exp</span>
              </div>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(freelancer.id)}
              aria-label={isSaved ? 'Remove saved freelancer' : 'Save freelancer'}
              title={isSaved ? 'Saved' : 'Save Freelancer'}
              className={`p-2 rounded-xl border transition-colors shrink-0 ${
                isSaved
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-brand-500'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          {freelancer.bio}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {freelancer.skills.slice(0, 5).map((skill) => (
            <Badge key={skill} variant="neutral" size="sm">
              {skill}
            </Badge>
          ))}
        </div>

        {freelancer.portfolio[0] && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
            <FolderGit2 className="w-4 h-4 text-accent-500 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-slate-800 dark:text-slate-100 truncate">
                {freelancer.portfolio[0].title}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {freelancer.portfolio[0].summary}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-slate-900 dark:text-white">
              {freelancer.rateLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-semibold">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {freelancer.rating.toFixed(2)} ({freelancer.reviewsCount})
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Briefcase className="w-3.5 h-3.5" /> {freelancer.earned}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Badge variant={avail.variant} size="sm">
              {avail.label}
            </Badge>
            <Badge variant="primary" size="sm">
              <Sparkles className="w-3 h-3 mr-1" /> {freelancer.matchScore}% Match
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link to={`/freelancers/${freelancer.id}`}>
            <Button variant="outline" size="sm" className="w-full">
              View Profile
            </Button>
          </Link>
          {onHire ? (
            <Button variant="primary" size="sm" className="w-full" onClick={() => onHire(freelancer)}>
              Hire Freelancer
            </Button>
          ) : (
            <Link to={hireHref || `/register?role=client`}>
              <Button variant="primary" size="sm" className="w-full">
                Hire Freelancer
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
};
