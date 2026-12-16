import React, { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export interface FilterGroup {
  id: string;
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}

interface FilterSidebarProps {
  title?: string;
  groups: FilterGroup[];
  activeCount: number;
  onReset: () => void;
  extraSlot?: React.ReactNode;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  title = 'Filters',
  groups,
  activeCount,
  onReset,
  extraSlot,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <Card className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white lg:cursor-default"
        >
          <SlidersHorizontal className="w-4 h-4 text-brand-500" />
          <span>{title}</span>
          {activeCount > 0 && (
            <Badge variant="primary" size="sm">
              {activeCount}
            </Badge>
          )}
          <span className="lg:hidden text-slate-400">
            {mobileExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      <div className={`space-y-5 ${mobileExpanded ? 'block' : 'hidden lg:block'}`}>
        {groups.map((group) => (
          <div key={group.id} className="space-y-2">
            <label
              htmlFor={`filter-${group.id}`}
              className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {group.label}
            </label>
            <select
              id={`filter-${group.id}`}
              value={group.value}
              onChange={(e) => group.onChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              {group.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        {extraSlot}
      </div>
    </Card>
  );
};
