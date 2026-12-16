import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Bug, Calendar, CheckCircle2, FileCheck2, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import {
  AIInsightPanel,
  BudgetChart,
  ProgressCard,
  ProjectHealthCard,
} from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const MonitoringDashboardPage: React.FC = () => {
  const { projectId, baseMonitoringPath, snapshot } = useMonitoringScope();
  const { state } = useMonitoring();
  const { milestones, meetings } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const projTasks = state.tasks.filter((t) => t.projectId === effId);
  const projFeatures = state.features.filter((f) => f.projectId === effId);
  const projBugs = state.bugs.filter((b) => b.projectId === effId);
  const projRisks = state.risks.filter((r) => r.projectId === effId);
  const projDeliverables = state.deliverables.filter((d) => d.projectId === effId);
  const projActivities = state.activities.filter((a) => a.projectId === effId);
  const projCats = state.budgetCategories[effId] || state.budgetCategories[1] || [];
  const overdueTasks = projTasks.filter((t) => t.status !== 'COMPLETED' && t.actualDurationDays > t.expectedDurationDays);
  const pendingCRs = state.changeRequests.filter((c) => c.projectId === effId && c.status !== 'APPROVED' && c.status !== 'REJECTED');
  const contractMilestones = milestones.filter((m) => (m.contractId ?? 1) === (milestones.some((x) => x.contractId === projectId) ? projectId : 1));

  const featureBarData = projFeatures.map((f) => ({
    name: f.title.length > 14 ? `${f.title.slice(0, 14)}…` : f.title,
    progress: f.progressPercent,
  }));

  return (
    <MonitoringLayout title="Project Monitoring Dashboard">
      {/* 8 Core KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ProgressCard
          label="1. Overall Progress"
          value={`${snapshot.overallProgress}%`}
          percent={snapshot.overallProgress}
          sublabel="Tasks + Features + Milestones"
          tone="primary"
        />
        <ProgressCard
          label="2. Time Progress"
          value={`${snapshot.timeElapsedPercent}%`}
          percent={snapshot.timeElapsedPercent}
          sublabel={`${snapshot.daysElapsed}/${snapshot.daysTotal} Days Elapsed`}
          tone={snapshot.timeElapsedPercent > snapshot.overallProgress + 10 ? 'warning' : 'primary'}
        />
        <ProgressCard
          label="3. Budget Utilization"
          value={`${snapshot.budgetUtilizedPercent}%`}
          percent={snapshot.budgetUtilizedPercent}
          sublabel={`₹${snapshot.fundedAmount.toLocaleString()} / ₹${snapshot.originalContract.toLocaleString()}`}
          tone="primary"
        />
        <ProgressCard
          label="4. Task Completion"
          value={`${snapshot.completedTasks}/${snapshot.totalTasks}`}
          percent={snapshot.totalTasks ? Math.round((snapshot.completedTasks / snapshot.totalTasks) * 100) : 0}
          sublabel={`${snapshot.overdueTasksCount} overdue · ${snapshot.blockedTasksCount} blocked`}
          tone={snapshot.blockedTasksCount > 0 ? 'warning' : 'success'}
        />
        <ProgressCard
          label="5. Milestone Completion"
          value={`${snapshot.completedMilestones}/${snapshot.totalMilestones}`}
          percent={snapshot.totalMilestones ? Math.round((snapshot.completedMilestones / snapshot.totalMilestones) * 100) : 0}
          sublabel="Escrow gates verified"
          tone="success"
        />
        <ProgressCard
          label="6. Feature Completion"
          value={`${snapshot.completedFeatures}/${snapshot.totalFeatures}`}
          percent={snapshot.totalFeatures ? Math.round((snapshot.completedFeatures / snapshot.totalFeatures) * 100) : 0}
          sublabel="Client feature approvals"
          tone="primary"
        />
        <ProgressCard
          label="7. Quality Score"
          value={`${snapshot.qualityScore}/100`}
          percent={snapshot.qualityScore}
          sublabel={`${snapshot.testPassRate}% tests · ${snapshot.openBugs} open bugs`}
          tone={snapshot.criticalBugs > 0 ? 'danger' : 'success'}
        />
        <ProgressCard
          label="8. Project Health"
          value={snapshot.health.label}
          percent={snapshot.health.score}
          sublabel={`SPI ${snapshot.evm.spi} · CPI ${snapshot.evm.cpi}`}
          tone={snapshot.health.status === 'GREEN' ? 'success' : snapshot.health.status === 'YELLOW' ? 'warning' : 'danger'}
        />
      </div>

      {/* Health Reasons Panel */}
      <ProjectHealthCard health={snapshot.health} />

      {/* Preserved Baseline Summary */}
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Locked Original Project Baseline ({snapshot.baseline.id})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Established {snapshot.baseline.establishedAt} · Preserved permanently alongside approved Change Requests.
            </p>
          </div>
          <Badge variant="secondary" size="sm">{snapshot.baseline.contractModel}</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-400">Original vs Revised Contract</span>
            <p className="font-bold text-slate-900 dark:text-white mt-0.5">
              ₹{snapshot.baseline.originalContractAmount.toLocaleString()} → ₹{snapshot.baseline.revisedContractAmount.toLocaleString()}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-400">Original vs Revised Deadline</span>
            <p className="font-bold text-slate-900 dark:text-white mt-0.5">
              {snapshot.baseline.originalDeadline} → {snapshot.baseline.revisedDeadline}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-400">Agreed Scope Baseline</span>
            <p className="text-slate-700 dark:text-slate-200 mt-0.5 line-clamp-2">{snapshot.baseline.agreedScope}</p>
          </div>
        </div>
      </Card>

      {/* Budget & Feature Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BudgetChart categories={projCats} />
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Feature Completion Progress (%)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureBarData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="progress" name="Completion %" fill="#8067F5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Operational Signals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" /> Overdue Tasks &amp; Pending Approvals
            </h3>
            <Link to={`${baseMonitoringPath}/tasks`}>
              <Button variant="ghost" size="sm">View All <ArrowRight className="w-3.5 h-3.5" /></Button>
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {overdueTasks.map((t) => (
              <div key={t.id} className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex justify-between items-center">
                <span className="font-bold text-rose-800 dark:text-rose-200">{t.title}</span>
                <Badge variant="danger" size="sm">+{t.actualDurationDays - t.expectedDurationDays}d delay</Badge>
              </div>
            ))}
            {pendingCRs.map((cr) => (
              <div key={cr.id} className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex justify-between items-center">
                <span className="font-bold text-amber-800 dark:text-amber-200">Pending CR: {cr.title}</span>
                <Badge variant="warning" size="sm">{cr.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bug className="w-4 h-4 text-rose-500" /> Open Bugs &amp; Active Risks
            </h3>
            <Link to={`${baseMonitoringPath}/quality`}>
              <Button variant="ghost" size="sm">Quality <ArrowRight className="w-3.5 h-3.5" /></Button>
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {projBugs.filter((b) => b.status !== 'CLOSED').map((b) => (
              <div key={b.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex justify-between items-center">
                <span className="font-semibold text-slate-800 dark:text-slate-100">{b.title}</span>
                <Badge variant={b.severity === 'CRITICAL' ? 'danger' : 'warning'} size="sm">{b.severity}</Badge>
              </div>
            ))}
            {projRisks.filter((r) => r.status !== 'RESOLVED').slice(0, 2).map((r) => (
              <div key={r.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> {r.title}
                </span>
                <Badge variant="secondary" size="sm">{r.probability}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Milestones, Deliverables, Meetings & Activity Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-4 space-y-2.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Milestones ({contractMilestones.length})
          </h4>
          {contractMilestones.slice(0, 3).map((m) => (
            <div key={m.num} className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
              <span className="font-semibold truncate pr-2">#{m.num} {m.title}</span>
              <Badge variant="primary" size="sm">{m.status}</Badge>
            </div>
          ))}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-brand-500" /> Recent Deliverables
          </h4>
          {projDeliverables.slice(0, 3).map((d) => (
            <div key={d.id} className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
              <span className="font-semibold truncate pr-2">{d.moduleName} ({d.version})</span>
              <Badge variant={d.approvalStatus === 'APPROVED' ? 'success' : 'warning'} size="sm">{d.approvalStatus}</Badge>
            </div>
          ))}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-500" /> Activity &amp; Upcoming Meetings
          </h4>
          {meetings.slice(0, 1).map((mt) => (
            <div key={mt.id} className="text-xs p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30">
              <p className="font-bold text-blue-700 dark:text-blue-200">{mt.title}</p>
              <p className="text-[11px] text-blue-600 dark:text-blue-300">{mt.scheduledFor}</p>
            </div>
          ))}
          {projActivities.slice(0, 2).map((a) => (
            <p key={a.id} className="text-[11px] text-slate-600 dark:text-slate-300 border-l-2 border-brand-400 pl-2">
              {a.summary}
            </p>
          ))}
        </Card>
      </div>

      {/* AI Recommendations */}
      <AIInsightPanel
        title="AI Project Intelligence & Health Recommendations"
        verifiedFacts={[
          `Completed ${snapshot.completedTasks}/${snapshot.totalTasks} tasks and ${snapshot.completedFeatures}/${snapshot.totalFeatures} features.`,
          `Earned Value Index: SPI = ${snapshot.evm.spi}, CPI = ${snapshot.evm.cpi}.`,
        ]}
        predictions={[
          'AI Estimate: Payment integration and critical webhook fix represent the primary schedule bottleneck (~6 days potential variance).',
          'AI Advisory: Resolving BUG-1 unlocks blocked task MT-6 (Order Management API Sync).',
        ]}
        actionSlot={
          <Link to={`${baseMonitoringPath}/ai`}>
            <Button size="sm" variant="primary">Open Natural Language AI Assistant →</Button>
          </Link>
        }
      />
    </MonitoringLayout>
  );
};
