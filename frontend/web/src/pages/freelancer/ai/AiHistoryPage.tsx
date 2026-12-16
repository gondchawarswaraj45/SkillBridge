import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, History, Search, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiHistoryPage: React.FC = () => {
  const { aiHistory } = usePlatform();
  const toast = useToast();
  const [query, setQuery] = useState('');

  const filtered = aiHistory.filter((item) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      item.toolName.toLowerCase().includes(q) ||
      item.inputSummary.toLowerCase().includes(q) ||
      item.outputSummary.toLowerCase().includes(q)
    );
  });

  const handleExportAll = () => {
    downloadTextReport(
      'skillbridge-ai-history.txt',
      'SkillBridge Freelancer AI Interaction History',
      aiHistory.map(
        (h) =>
          `[${h.timestamp}] ${h.toolName} (Score: ${h.score ?? 'N/A'})\nInput: ${h.inputSummary}\nResult: ${h.outputSummary}\n`
      )
    );
    toast.success('AI History Exported', 'Downloaded skillbridge-ai-history.txt');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-6 h-6 text-brand-500" /> AI Interaction History
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit past Resume Analyses, Portfolio Audits, Proposal Drafts, and Career Roadmap diagnostics.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExportAll}>
              <Download className="w-3.5 h-3.5" /> Export All Reports
            </Button>
            <Link to="/freelancer/ai">
              <Button variant="primary" size="sm">
                <Sparkles className="w-3.5 h-3.5" /> AI Career Center
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search AI run history..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No AI runs matching search"
            description="Run any tool inside the AI Career Center to record history automatically."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((entry) => (
              <Card key={entry.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary" size="sm">{entry.toolName}</Badge>
                    {typeof entry.score === 'number' && (
                      <Badge variant="success" size="sm">Score: {entry.score}/100</Badge>
                    )}
                    <span className="text-[11px] text-slate-400">{entry.timestamp}</span>
                  </div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white pt-1">
                    Input: {entry.inputSummary}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{entry.outputSummary}</p>
                </div>

                <Link to={entry.route} className="shrink-0">
                  <Button variant="outline" size="sm">Re-Open Tool</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
