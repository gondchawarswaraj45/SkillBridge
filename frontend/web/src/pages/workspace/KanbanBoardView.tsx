import React from 'react';
import { Kanban } from 'lucide-react';
import { KanbanBoard } from '@/components/workspace/KanbanBoard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';

export const KanbanBoardView: React.FC = () => {
  const { portalRole, contract, basePath } = useWorkspaceScope();

  return (
    <WorkspaceShell activeSection="kanban">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Kanban className="w-5 h-5 text-brand-500" /> Project Kanban Board
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Drag and drop cards across stages or open any task card for comments, files, and history ({portalRole} view).
            </p>
          </div>
        </div>

        <KanbanBoard contractId={contract.id} taskBasePath={`${basePath}/tasks`} />
      </div>
    </WorkspaceShell>
  );
};
