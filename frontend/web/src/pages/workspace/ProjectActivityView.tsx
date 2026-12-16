import React from 'react';
import { Activity, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ActivityTimeline } from '@/components/workspace/ActivityTimeline';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';

export const ProjectActivityView: React.FC = () => {
  const { contract, contractActivities } = useWorkspaceScope();

  const handleExportLog = () => {
    const lines = contractActivities.map(
      (a) => `[${a.timestamp}] [${a.type}] ${a.title} — ${a.description} (${a.actor}, ${a.role})`
    );
    triggerTextDownload(
      `SkillBridge_Activity_Contract_${contract.id}.log`,
      [`Activity Log for Contract #${contract.id}: ${contract.title}`, '', ...lines].join('\n')
    );
  };

  return (
    <WorkspaceShell activeSection="activity">
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-500" /> Chronological Project Activity Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Immutable timeline of project initiation, milestones, tasks, file uploads, deliverables, and escrow releases.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExportLog} className="gap-1.5 shrink-0">
            <Download className="w-4 h-4" /> Export Audit Log
          </Button>
        </div>

        <ActivityTimeline activities={contractActivities} showFilter />
      </Card>
    </WorkspaceShell>
  );
};
