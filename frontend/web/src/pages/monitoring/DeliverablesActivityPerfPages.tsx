import React, { useState } from 'react';
import { Activity, CheckCircle2, FileCode, MessageSquare, Plus, RotateCcw, Upload } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { BudgetChart, EvmCalculatorCard, ProgressCard } from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const DeliverablesMonitoringPage: React.FC = () => {
  const { projectId, role } = useMonitoringScope();
  const { state, uploadDeliverableVersion, reviewDeliverableVersion } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const deliverables = state.deliverables.filter((d) => d.projectId === effId);

  const [moduleName, setModuleName] = useState('Payment Module');
  const [version, setVersion] = useState('v1.2');
  const [fileName, setFileName] = useState('payment-gateway-v1.2.zip');
  const [notes, setNotes] = useState('');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    uploadDeliverableVersion({
      projectId: effId,
      moduleName: moduleName.trim(),
      category: 'SOURCE_CODE',
      version: version.trim(),
      fileName: fileName.trim(),
      fileSize: '3.8 MB',
      uploadedBy: currentUser.name,
      changeDescription: notes.trim() || 'Updated deliverable artifact with changelog.',
    });
    setNotes('');
  };

  return (
    <MonitoringLayout title="Deliverables & Version History Repository">
      {role === 'freelancer' && (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-brand-500" /> Upload New Deliverable Version (Preserves History)
          </h3>
          <form onSubmit={handleUpload} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input type="text" value={moduleName} onChange={(e) => setModuleName(e.target.value)} placeholder="Module Name" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
            <input type="text" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Version (e.g. v1.2)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
            <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="Filename" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Submit Version</Button>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {deliverables.map((d) => (
          <Card key={d.id} className="p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-600">
                <FileCode className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {d.moduleName} — {d.version}
                  </span>
                  <Badge variant={d.approvalStatus === 'APPROVED' ? 'success' : d.approvalStatus === 'REVISION_REQUESTED' ? 'danger' : 'warning'} size="sm">
                    {d.approvalStatus}
                  </Badge>
                </div>
                <p className="text-slate-500 mt-0.5">
                  File: {d.fileName} ({d.fileSize}) · Uploaded by {d.uploadedBy} on {d.uploadedAt}
                </p>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">{d.changeDescription}</p>
                {d.approvedTimestamp && (
                  <p className="text-[11px] text-emerald-600 font-semibold">
                    Client Accepted: {d.approvedTimestamp}
                  </p>
                )}
              </div>
            </div>

            {role === 'client' && d.approvalStatus === 'PENDING' && (
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={() => reviewDeliverableVersion(d.id, 'APPROVED')}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => reviewDeliverableVersion(d.id, 'REVISION_REQUESTED')}>
                  <RotateCcw className="w-3.5 h-3.5" /> Request Revision
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </MonitoringLayout>
  );
};

export const ActivityMonitoringPage: React.FC = () => {
  const { projectId, role } = useMonitoringScope();
  const { state, convertMeetingActionToTask } = useMonitoring();
  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const drafts = state.meetingDrafts.filter((d) => d.projectId === effId);
  const activities = state.activities.filter((a) => a.projectId === effId);

  return (
    <MonitoringLayout title="Communication, Meeting Intelligence & Activity Log">
      {drafts.map((mt) => (
        <Card key={mt.id} className="p-5 space-y-3 border-brand-200 dark:border-brand-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-500" /> AI Meeting Intelligence — {mt.meetingTitle}
            </h3>
            <Badge variant="primary" size="sm">{mt.meetingDate}</Badge>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">{mt.summary}</p>
          <div className="text-xs space-y-1">
            <p className="font-bold">Key Decisions:</p>
            {mt.decisions.map((d, i) => <p key={i} className="text-slate-500">• {d}</p>)}
          </div>
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold">Review AI Action Items Before Creating Tasks:</p>
            {mt.actionItems.map((ai) => (
              <div key={ai.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap justify-between items-center gap-2 text-xs">
                <span>
                  <strong>{ai.assignee}:</strong> {ai.title} (Due {ai.deadline})
                </span>
                {ai.convertedToTask ? (
                  <Badge variant="success" size="sm">Converted to Task</Badge>
                ) : role !== 'admin' ? (
                  <Button size="sm" variant="secondary" onClick={() => convertMeetingActionToTask(mt.id, ai.id)}>
                    Approve &amp; Create Task
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-500" /> Chronological Project Audit Activity
        </h3>
        <div className="space-y-2 text-xs">
          {activities.map((a) => (
            <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between gap-2">
              <div>
                <span className="font-bold text-brand-600 dark:text-brand-300">[{a.kind}]</span>{' '}
                <span className="text-slate-800 dark:text-slate-100">{a.summary}</span>
              </div>
              <span className="text-slate-400 whitespace-nowrap">{a.timestamp}</span>
            </div>
          ))}
        </div>
      </Card>
    </MonitoringLayout>
  );
};

export const PerformanceMonitoringPage: React.FC = () => {
  const { projectId, snapshot } = useMonitoringScope();
  const { state } = useMonitoring();
  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const cats = state.budgetCategories[effId] || state.budgetCategories[1] || [];

  const trendData = [
    { sprint: 'Week 1', planned: 20, actual: 22 },
    { sprint: 'Week 2', planned: 40, actual: 38 },
    { sprint: 'Week 3', planned: 60, actual: 45 },
  ];

  return (
    <MonitoringLayout title="Performance Analytics & Earned Value Management (EVM)">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ProgressCard label="Schedule Performance" value={`SPI ${snapshot.evm.spi}`} sublabel={snapshot.evm.scheduleInterpretation} tone={snapshot.evm.spi >= 0.92 ? 'success' : 'warning'} />
        <ProgressCard label="Cost Performance" value={`CPI ${snapshot.evm.cpi}`} sublabel={snapshot.evm.costInterpretation} tone={snapshot.evm.cpi >= 0.92 ? 'success' : 'warning'} />
        <ProgressCard label="Test Quality Index" value={`${snapshot.qualityScore}/100`} percent={snapshot.qualityScore} />
        <ProgressCard label="Overall Health Score" value={`${snapshot.health.score}/100`} percent={snapshot.health.score} />
      </div>

      <EvmCalculatorCard evm={snapshot.evm} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Planned vs. Actual Progress Trajectory (%)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="sprint" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="planned" name="Planned %" fill="#5146E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="actual" name="Actual %" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <BudgetChart categories={cats} />
      </div>
    </MonitoringLayout>
  );
};
