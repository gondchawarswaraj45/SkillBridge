import React from 'react';
import { cn } from '@/utils/cn';

export const SkeletonLine: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 h-4', className)} />
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4',
      className
    )}
  >
    <div className="flex items-center justify-between">
      <SkeletonLine className="w-24 h-5" />
      <SkeletonLine className="w-16 h-5" />
    </div>
    <SkeletonLine className="w-3/4 h-5" />
    <SkeletonLine className="w-full h-3" />
    <SkeletonLine className="w-5/6 h-3" />
    <div className="pt-2 flex gap-2">
      <SkeletonLine className="w-16 h-6 rounded-xl" />
      <SkeletonLine className="w-16 h-6 rounded-xl" />
      <SkeletonLine className="w-16 h-6 rounded-xl" />
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
    <SkeletonLine className="w-48 h-5 mb-4" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 py-2 border-t border-slate-100 dark:border-slate-800">
        <SkeletonLine className="w-8 h-8 rounded-full shrink-0" />
        <SkeletonLine className="flex-1 h-4" />
        <SkeletonLine className="w-24 h-4" />
        <SkeletonLine className="w-20 h-4" />
      </div>
    ))}
  </div>
);
