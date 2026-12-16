import React, { useMemo, useState } from 'react';
import { Calendar, CheckSquare, Kanban, Layers, List, Plus, ShieldCheck, Star } from 'lucide-react';
import type { MonitoringTaskStatus } from '@skillbridge/shared';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

type TaskViewMode = 'KANBAN' | 'LIST' | 'CALENDAR' | 'GANTT' | 'PRIORITY' | 'MY_TASKS';
const ALL_TASK_STATUSES: MonitoringTaskStatus[] = [
  'BACKLOG',
  'TODO',
  'IN_PROGRESS',
  'BLOCKED',
  'IN_REVIEW',
  'REVISION',
  'COMPLETED',
  'CANCELLED',
];

export const TaskMonitoringPage: React.FC = () => {
  const { projectId, role } = useMonitoringScope();
  const { state, addMonitoringTask, updateMonitoringTaskStatus, toggleSubtask } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const tasks = state.tasks.filter((t) => t.projectId === effId);

  const [viewMode, setViewMode] = useState<TaskViewMode>('KANBAN');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH');
  const [depId, setDepId] = useState('');
  const deadline = '2026-12-04';

  const visibleTasks = useMemo(() => {
    if (viewMode === 'MY_TASKS') {
      return tasks.filter((t) => t.assignedPerson.toLowerCase().includes(currentUser.name.split(' ')[0].toLowerCase()));
    }
    if (viewMode === 'PRIORITY') {
      const rank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
      return [...tasks].sort((a, b) => rank[a.priority] - rank[b.priority]);
    }
    return tasks;
  }, [tasks, viewMode, currentUser.name]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || role === 'admin') return;
    addMonitoringTask({
      projectId: effId,
      title: title.trim(),
      description: 'Tracked sprint task with prerequisite dependency check.',
      assignedPerson: currentUser.name,
      priority,
      assignedDate: '2026-11-26',
      expectedStartDate: '2026-11-26',
      expectedEndDate: deadline,
      expectedDurationDays: 4,
      actualDurationDays: 0,
      estimatedHours: 12,
      actualHours: 0,
      progressPercent: 0,
      status: depId ? 'BLOCKED' : 'TODO',
      dependencyTaskIds: depId ? [depId] : [],
      recurring: 'NONE',
    });
    setTitle('');
    setDepId('');
  };

  return (
    <MonitoringLayout title="Task & Work Progress Monitoring">
      {/* 6 View Modes */}
      <Card className="p-3 flex flex-wrap gap-1.5">
        {([
          ['KANBAN', 'Kanban Board', <Kanban className="w-3.5 h-3.5" key="k" />],
          ['LIST', 'List View', <List className="w-3.5 h-3.5" key="l" />],
          ['CALENDAR', 'Calendar View', <Calendar className="w-3.5 h-3.5" key="c" />],
          ['GANTT', 'Gantt Chart', <Layers className="w-3.5 h-3.5" key="g" />],
          ['PRIORITY', 'Priority View', <Star className="w-3.5 h-3.5" key="p" />],
          ['MY_TASKS', 'My Tasks', <CheckSquare className="w-3.5 h-3.5" key="m" />],
        ] as const).map(([m, label, icon]) => (
          <Button key={m} size="sm" variant={viewMode === m ? 'primary' : 'outline'} onClick={() => setViewMode(m)}>
            {icon} {label}
          </Button>
        ))}
      </Card>

      {role !== 'admin' && (
        <Card className="p-4">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="New Task Title..."
              className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
              required
            />
            <select value={priority} onChange={(e) => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL')} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
            <select value={depId} onChange={(e) => setDepId(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
              <option value="">No Dependency</option>
              {tasks.map((t) => <option key={t.id} value={t.id}>Depends on: {t.title.slice(0, 22)}</option>)}
            </select>
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Add Task</Button>
          </form>
        </Card>
      )}

      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {(['TODO', 'IN_PROGRESS', 'BLOCKED', 'IN_REVIEW', 'REVISION', 'COMPLETED'] as MonitoringTaskStatus[]).map((col) => {
            const colTasks = tasks.filter((t) => t.status === col);
            return (
              <Card key={col} className="p-3 space-y-2.5 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {col.replace(/_/g, ' ')}
                  </span>
                  <Badge variant="secondary" size="sm">{colTasks.length}</Badge>
                </div>
                {colTasks.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-1">
                      <p className="font-bold text-slate-900 dark:text-white">{t.title}</p>
                      <Badge variant={t.priority === 'CRITICAL' ? 'danger' : t.priority === 'HIGH' ? 'warning' : 'secondary'} size="sm">
                        {t.priority}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500">{t.assignedPerson} · Due {t.expectedEndDate}</p>
                    {t.dependencyTaskIds.length > 0 && (
                      <p className="text-[10px] text-amber-600 dark:text-amber-300">
                        Depends on: {t.dependencyTaskIds.join(', ')}
                      </p>
                    )}
                    {t.subtasks.map((st) => (
                      <label key={st.id} className="flex items-center gap-1.5 text-[11px]">
                        <input type="checkbox" checked={st.done} onChange={() => toggleSubtask(t.id, st.id)} />
                        <span className={st.done ? 'line-through text-slate-400' : ''}>{st.title}</span>
                      </label>
                    ))}
                    {role !== 'admin' && (
                      <select
                        value={t.status}
                        onChange={(e) => updateMonitoringTaskStatus(t.id, e.target.value as MonitoringTaskStatus)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[11px]"
                      >
                        {ALL_TASK_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    )}
                  </div>
                ))}
              </Card>
            );
          })}
        </div>
      ) : viewMode === 'GANTT' ? (
        <Card className="p-5 space-y-2.5 text-xs">
          {visibleTasks.map((t, idx) => (
            <div key={t.id} className="space-y-1">
              <div className="flex justify-between">
                <span className="font-bold">{t.title}</span>
                <span>{t.expectedStartDate} → {t.expectedEndDate} ({t.status})</span>
              </div>
              <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full" style={{ marginLeft: `${Math.min(60, idx * 8)}%`, width: `${Math.max(15, t.expectedDurationDays * 7)}%` }} />
              </div>
            </div>
          ))}
        </Card>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((t) => (
            <Card key={t.id} className="p-4 flex flex-wrap justify-between items-center gap-2 text-xs">
              <div>
                <p className="font-extrabold text-slate-900 dark:text-white">{t.title}</p>
                <p className="text-slate-500">
                  {t.assignedPerson} · {t.expectedStartDate} → {t.expectedEndDate} · Est {t.estimatedHours}h / Act {t.actualHours}h
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={t.priority === 'CRITICAL' ? 'danger' : 'secondary'} size="sm">{t.priority}</Badge>
                <Badge variant={t.status === 'COMPLETED' ? 'success' : t.status === 'BLOCKED' ? 'danger' : 'primary'} size="sm">{t.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </MonitoringLayout>
  );
};

export const MilestoneMonitoringPage: React.FC = () => {
  const { projectId, role } = useMonitoringScope();
  const { milestones, fundMilestone, approveMilestone, requestMilestoneRevision } = useApp();
  const contractId = milestones.some((m) => m.contractId === projectId) ? projectId : 1;
  const rows = milestones.filter((m) => (m.contractId ?? 1) === contractId);

  return (
    <MonitoringLayout title="Milestone Monitoring & Escrow Gates">
      <div className="space-y-3">
        {rows.map((m) => (
          <Card key={m.num} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">Milestone #{m.num}</span>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{m.title}</h3>
                  <Badge variant={m.status === 'COMPLETED' || m.status === 'APPROVED' || m.status === 'PAYMENT_RELEASED' ? 'success' : 'primary'} size="sm">
                    {m.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Budget: ₹{m.amount.toLocaleString()} · {m.date} · {m.description || 'Deliverable-backed milestone'}
                </p>
              </div>

              {role === 'client' && (
                <div className="flex gap-2">
                  {m.status === 'PENDING' && (
                    <Button size="sm" variant="primary" onClick={() => fundMilestone(m.num, contractId)}>
                      Fund Milestone
                    </Button>
                  )}
                  {(m.status === 'SUBMITTED' || m.status === 'IN_REVIEW' || m.status === 'RESUBMITTED') && (
                    <>
                      <Button size="sm" variant="primary" onClick={() => approveMilestone(m.num, contractId)}>
                        <ShieldCheck className="w-3.5 h-3.5" /> Approve &amp; Release
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => requestMilestoneRevision(m.num, 'Verify integration tests before payout.', 'Dec 01, 2026', contractId)}>
                        Request Revision
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>

            {m.submissionsHistory && m.submissionsHistory.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                <p className="font-bold text-slate-600 dark:text-slate-300">Approval &amp; Submission History:</p>
                {m.submissionsHistory.map((h) => (
                  <p key={h.id} className="text-slate-500">• {h.submittedAt}: {h.notes} ({h.status})</p>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </MonitoringLayout>
  );
};
