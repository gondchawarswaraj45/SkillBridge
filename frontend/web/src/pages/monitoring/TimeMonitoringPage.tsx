import React, { useState } from 'react';
import { Calendar, Clock, GitBranch, Layers } from 'lucide-react';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { AIInsightPanel, ProgressCard, TimeTrackingWidget } from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

type VizMode = 'GANTT' | 'TIMELINE' | 'CALENDAR' | 'DEPENDENCIES';

export const TimeMonitoringPage: React.FC = () => {
  const { projectId, role, snapshot } = useMonitoringScope();
  const { state, addManualTimeLog, approveTimeLog } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const projTasks = state.tasks.filter((t) => t.projectId === effId);
  const projLogs = state.timeLogs.filter((l) => l.projectId === effId);

  const [vizMode, setVizMode] = useState<VizMode>('GANTT');
  const [taskId, setTaskId] = useState(projTasks[0]?.id || 'MT-5');
  const [hours, setHours] = useState('2.5');
  const [logDate, setLogDate] = useState('2026-11-25');
  const [desc, setDesc] = useState('');

  const totalMinutes = projLogs.reduce((s, l) => s + l.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const task = projTasks.find((t) => t.id === taskId);
    const mins = Math.max(15, Math.round((Number(hours) || 1) * 60));
    addManualTimeLog({
      projectId: effId,
      taskId,
      taskTitle: task?.title || 'Task Work',
      freelancerName: currentUser.name,
      date: logDate,
      startTime: '10:00',
      endTime: '12:30',
      durationMinutes: mins,
      description: desc.trim() || 'Manual effort log entry',
      billable: snapshot.baseline.contractModel === 'HOURLY',
    });
    setDesc('');
  };

  return (
    <MonitoringLayout title="Time & Schedule Monitoring">
      {/* Timeline Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ProgressCard label="Total Duration" value={`${snapshot.daysTotal} Days`} sublabel={`Start: ${snapshot.baseline.startDate}`} percent={snapshot.timeElapsedPercent} />
        <ProgressCard label="Elapsed / Remaining" value={`${snapshot.daysElapsed}d / ${snapshot.daysRemaining}d`} sublabel={`Revised Deadline: ${snapshot.baseline.revisedDeadline}`} />
        <ProgressCard label="Schedule Delay" value={`+${snapshot.delayedDays} Days`} sublabel={`SPI: ${snapshot.evm.spi}`} tone={snapshot.delayedDays > 0 ? 'warning' : 'success'} />
        <ProgressCard label="Logged Effort" value={`${totalHours} hrs`} sublabel={`Model: ${snapshot.baseline.contractModel === 'HOURLY' ? 'Hourly Billable' : 'Fixed-Price Tracking'}`} />
      </div>

      {/* Live Timer */}
      <TimeTrackingWidget projectId={effId} tasks={projTasks} readOnly={role !== 'freelancer'} />

      {/* Expected vs Actual Duration Table */}
      <Card className="p-5 space-y-3 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Task Planned Duration vs Actual Duration
        </h3>
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="py-2 pr-3">Task</th>
              <th className="py-2 pr-3">Expected</th>
              <th className="py-2 pr-3">Actual</th>
              <th className="py-2 pr-3">Difference</th>
              <th className="py-2 pr-3">Effort (Est/Act)</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {projTasks.map((t) => {
              const diff = t.actualDurationDays > 0 ? t.actualDurationDays - t.expectedDurationDays : 0;
              return (
                <tr key={t.id}>
                  <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">{t.title}</td>
                  <td className="py-2.5 pr-3">{t.expectedDurationDays} days</td>
                  <td className="py-2.5 pr-3">{t.actualDurationDays > 0 ? `${t.actualDurationDays} days` : '—'}</td>
                  <td className={`py-2.5 pr-3 font-bold ${diff > 0 ? 'text-rose-600' : diff < 0 ? 'text-emerald-600' : 'text-slate-500'}`}>
                    {diff > 0 ? `+${diff} days` : `${diff} days`}
                  </td>
                  <td className="py-2.5 pr-3">{t.estimatedHours}h / {t.actualHours}h</td>
                  <td className="py-2.5">
                    <Badge variant={t.status === 'COMPLETED' ? 'success' : t.status === 'BLOCKED' ? 'danger' : 'primary'} size="sm">
                      {t.status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Timeline Visualizations */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Schedule &amp; Dependency Visualizations
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['GANTT', 'Gantt Chart', <Layers className="w-3.5 h-3.5" key="g" />],
              ['TIMELINE', 'Timeline', <Clock className="w-3.5 h-3.5" key="t" />],
              ['CALENDAR', 'Calendar Deadlines', <Calendar className="w-3.5 h-3.5" key="c" />],
              ['DEPENDENCIES', 'Dependencies', <GitBranch className="w-3.5 h-3.5" key="d" />],
            ] as const).map(([mode, lbl, ic]) => (
              <Button key={mode} size="sm" variant={vizMode === mode ? 'primary' : 'outline'} onClick={() => setVizMode(mode)}>
                {ic} {lbl}
              </Button>
            ))}
          </div>
        </div>

        {vizMode === 'GANTT' && (
          <div className="space-y-2.5">
            {projTasks.map((t, idx) => (
              <div key={t.id} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{t.title}</span>
                  <span className="text-slate-500">{t.expectedStartDate} → {t.expectedEndDate} ({t.progressPercent}%)</span>
                </div>
                <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <div
                    className={`h-full rounded-full ${t.status === 'COMPLETED' ? 'bg-emerald-500' : t.status === 'BLOCKED' ? 'bg-rose-500' : 'bg-brand-500'}`}
                    style={{ marginLeft: `${Math.min(60, idx * 10)}%`, width: `${Math.max(15, t.expectedDurationDays * 7)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {vizMode === 'TIMELINE' && (
          <div className="space-y-2 border-l-2 border-brand-400 pl-4 text-xs">
            {projTasks.map((t) => (
              <div key={t.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="font-bold">{t.expectedStartDate} – {t.expectedEndDate}: {t.title}</p>
                <p className="text-slate-500">Assigned: {t.assignedPerson} · Status: {t.status}</p>
              </div>
            ))}
          </div>
        )}

        {vizMode === 'CALENDAR' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {projTasks.map((t) => (
              <div key={t.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <p className="font-bold">{t.expectedEndDate}</p>
                  <p className="text-slate-500">{t.title}</p>
                </div>
                <Badge variant={t.actualDurationDays > t.expectedDurationDays ? 'danger' : 'secondary'} size="sm">
                  {t.status}
                </Badge>
              </div>
            ))}
          </div>
        )}

        {vizMode === 'DEPENDENCIES' && (
          <div className="space-y-2 text-xs">
            {projTasks.map((t) => {
              const prereqs = t.dependencyTaskIds.map((id) => projTasks.find((p) => p.id === id)?.title || id);
              return (
                <div key={t.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap justify-between gap-2">
                  <span className="font-bold">{t.title}</span>
                  <span className="text-slate-500">
                    {prereqs.length > 0 ? `Requires completion of: ${prereqs.join(', ')}` : 'Root task (no prerequisites)'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Manual Time Entry & Log History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {role === 'freelancer' && (
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Manual Time Entry</h3>
            <form onSubmit={handleManualAdd} className="space-y-3 text-xs">
              <select value={taskId} onChange={(e) => setTaskId(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
                {projTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="Hours" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
                <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              </div>
              <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description of work..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              <Button type="submit" size="sm" variant="primary">Record Manual Hours</Button>
            </form>
          </Card>
        )}

        <Card className={`p-5 space-y-3 ${role !== 'freelancer' ? 'lg:col-span-2' : ''}`}>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Time Log History ({projLogs.length})
          </h3>
          <div className="space-y-2 text-xs">
            {projLogs.map((l) => (
              <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{l.taskTitle} · {(l.durationMinutes / 60).toFixed(1)}h</p>
                  <p className="text-slate-500">{l.date} ({l.startTime}–{l.endTime}) · {l.description}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant={l.approvalStatus === 'APPROVED' ? 'success' : l.approvalStatus === 'REJECTED' ? 'danger' : 'warning'} size="sm">
                    {l.approvalStatus}
                  </Badge>
                  {role === 'client' && l.approvalStatus === 'PENDING' && (
                    <Button size="sm" variant="outline" onClick={() => approveTimeLog(l.id, 'APPROVED')}>
                      Approve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <AIInsightPanel
        title="AI Time & Schedule Prediction"
        verifiedFacts={[
          `Time Elapsed: ${snapshot.timeElapsedPercent}% | Schedule Performance Index (SPI): ${snapshot.evm.spi}.`,
          `Overdue tasks detected: ${snapshot.overdueTasksCount}.`,
        ]}
        predictions={[
          'AI Estimate: Payment integration and blocked dependent task MT-6 may delay final completion by approximately 6 days beyond original baseline.',
        ]}
      />
    </MonitoringLayout>
  );
};
