import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  DollarSign,
  FileText,
  FolderGit2,
  Layers,
  Upload,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { WorkspaceActivity } from '@/context/AppContext';
import { cn } from '@/utils/cn';

interface ActivityTimelineProps {
  activities: WorkspaceActivity[];
  limit?: number;
  showFilter?: boolean;
}

const FILTER_TYPES: ('ALL' | WorkspaceActivity['type'])[] = [
  'ALL',
  'MILESTONE',
  'DELIVERABLE',
  'TASK',
  'FILE',
  'PAYMENT',
  'PROJECT',
];

function activityIcon(type: WorkspaceActivity['type']) {
  switch (type) {
    case 'PAYMENT':
      return { icon: <DollarSign className="w-4 h-4" />, bg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' };
    case 'DELIVERABLE':
      return { icon: <Upload className="w-4 h-4" />, bg: 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400' };
    case 'MILESTONE':
      return { icon: <Layers className="w-4 h-4" />, bg: 'bg-accent-50 dark:bg-accent-950/60 text-accent-600 dark:text-accent-400' };
    case 'TASK':
      return { icon: <FolderGit2 className="w-4 h-4" />, bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400' };
    case 'FILE':
      return { icon: <FileText className="w-4 h-4" />, bg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400' };
    case 'PROJECT':
    default:
      return { icon: <Briefcase className="w-4 h-4" />, bg: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300' };
  }
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  activities,
  limit,
  showFilter = true,
}) => {
  const [filterType, setFilterType] = useState<'ALL' | WorkspaceActivity['type']>('ALL');

  const filtered = activities
    .filter((a) => filterType === 'ALL' || a.type === filterType)
    .slice(0, limit ?? activities.length);

  return (
    <div className="space-y-4">
      {showFilter && (
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                filterType === type
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
            >
              {type === 'ALL' ? 'All Events' : type}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          No recorded events match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = activityIcon(item.type);
            return (
              <div
                key={item.id}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800"
              >
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', meta.bg)}>
                  {meta.icon}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</p>
                    <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.description}</p>
                  <div className="flex items-center gap-2 pt-0.5 text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-brand-500" /> {item.actor}
                    </span>
                    <Badge variant="neutral" size="sm">{item.role}</Badge>
                    <Badge variant="outline" size="sm">{item.type}</Badge>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
