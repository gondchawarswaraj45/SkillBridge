import React from 'react';
import { Download, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AiAssistantPanelProps {
  title: string;
  badge?: string;
  description: string;
  score?: number;
  scoreLabel?: string;
  controls: React.ReactNode;
  outputSlot?: React.ReactNode;
  onDownloadReport?: () => void;
}

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  title,
  badge = 'SkillBridge AI',
  description,
  score,
  scoreLabel = 'Score',
  controls,
  outputSlot,
  onDownloadReport,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-5 p-6 space-y-5">
        <div className="space-y-1.5">
          <Badge variant="primary" size="sm">
            <Sparkles className="w-3 h-3 mr-1" /> {badge}
          </Badge>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>

        {controls}
      </Card>

      <Card className="lg:col-span-7 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            {typeof score === 'number' && (
              <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                {scoreLabel}: {score}/100
              </div>
            )}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Interactive AI Diagnostics Output
            </span>
          </div>

          {onDownloadReport && (
            <Button variant="outline" size="sm" onClick={onDownloadReport}>
              <Download className="w-3.5 h-3.5" /> Download Report
            </Button>
          )}
        </div>

        {outputSlot}
      </Card>
    </div>
  );
};
