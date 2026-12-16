import React, { useState } from 'react';
import { AlertOctagon, Bug, CheckCircle2, Plus, ShieldAlert, Users } from 'lucide-react';
import type { BugSeverity, BugStatus, RiskCategory, RiskLevel, TestCaseStatus, TestType } from '@skillbridge/shared';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { AIInsightPanel, ProgressCard } from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const QualityMonitoringPage: React.FC = () => {
  const { projectId, role, snapshot } = useMonitoringScope();
  const { state, addTestCase, updateTestStatus, reportBug, updateBugStatus } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const tests = state.testCases.filter((tc) => tc.projectId === effId);
  const bugs = state.bugs.filter((b) => b.projectId === effId);

  const [tcTitle, setTcTitle] = useState('');
  const [tcType, setTcType] = useState<TestType>('FUNCTIONAL');
  const [bugTitle, setBugTitle] = useState('');
  const [bugSev, setBugSev] = useState<BugSeverity>('HIGH');

  const handleAddTc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcTitle.trim()) return;
    addTestCase({
      projectId: effId,
      testCaseCode: `TC-${tests.length + 10}`,
      title: tcTitle.trim(),
      testType: tcType,
      description: 'Automated & manual verification scenario.',
      preconditions: 'Staging environment active.',
      steps: '1. Execute flow\n2. Assert state update.',
      expectedResult: 'Zero console/API errors.',
      actualResult: 'Pending execution.',
      status: 'NOT_EXECUTED',
      tester: currentUser.name,
      relatedFeature: 'Payment Gateway Integration',
    });
    setTcTitle('');
  };

  const handleAddBug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim()) return;
    reportBug({
      projectId: effId,
      title: bugTitle.trim(),
      description: 'Reported from Quality Monitoring console.',
      severity: bugSev,
      priority: bugSev,
      relatedFeature: 'Payment Gateway Integration',
      assignedPerson: 'Swaraj Gondchawar',
      reportedBy: currentUser.name,
      resolutionDeadline: '2026-12-03',
    });
    setBugTitle('');
  };

  return (
    <MonitoringLayout title="Quality, Testing & Bug Monitoring">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ProgressCard label="Quality Score" value={`${snapshot.qualityScore}/100`} percent={snapshot.qualityScore} tone="success" />
        <ProgressCard label="Test Pass Rate" value={`${snapshot.testPassRate}%`} percent={snapshot.testPassRate} sublabel={`${snapshot.passedTests}/${snapshot.totalTests} Passed`} />
        <ProgressCard label="Open Bugs" value={String(snapshot.openBugs)} sublabel={`${snapshot.criticalBugs} Critical`} tone={snapshot.criticalBugs > 0 ? 'danger' : 'warning'} />
        <ProgressCard label="Supported Test Types" value="8 Suites" sublabel="Functional, UI, Security, UAT…" />
      </div>

      {/* Test Case Management */}
      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Test Case Execution Matrix
        </h3>

        {role !== 'admin' && (
          <form onSubmit={handleAddTc} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input type="text" value={tcTitle} onChange={(e) => setTcTitle(e.target.value)} placeholder="New Test Case Title..." className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
            <select value={tcType} onChange={(e) => setTcType(e.target.value as TestType)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
              {(['FUNCTIONAL', 'UI', 'PERFORMANCE', 'SECURITY', 'COMPATIBILITY', 'INTEGRATION', 'REGRESSION', 'UAT'] as TestType[]).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Add Test</Button>
          </form>
        )}

        <div className="space-y-2 text-xs">
          {tests.map((tc) => (
            <div key={tc.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap justify-between items-center gap-2">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{tc.testCaseCode}: {tc.title}</p>
                <p className="text-slate-500">{tc.testType} · Tester: {tc.tester} · Actual: {tc.actualResult}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={tc.status === 'PASSED' ? 'success' : tc.status === 'FAILED' ? 'danger' : 'warning'} size="sm">{tc.status}</Badge>
                {role !== 'admin' && (
                  <select
                    value={tc.status}
                    onChange={(e) => updateTestStatus(tc.id, e.target.value as TestCaseStatus)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                  >
                    {(['NOT_EXECUTED', 'PASSED', 'FAILED', 'BLOCKED', 'RETEST_REQUIRED'] as TestCaseStatus[]).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Bug Tracking */}
      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Bug className="w-4 h-4 text-rose-500" /> Defect &amp; Bug Tracker ({bugs.length})
        </h3>
        {role !== 'admin' && (
          <form onSubmit={handleAddBug} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input type="text" value={bugTitle} onChange={(e) => setBugTitle(e.target.value)} placeholder="Report Bug Title..." className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
            <select value={bugSev} onChange={(e) => setBugSev(e.target.value as BugSeverity)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Report Bug</Button>
          </form>
        )}

        <div className="space-y-2 text-xs">
          {bugs.map((b) => (
            <div key={b.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap justify-between items-center gap-2">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{b.id}: {b.title}</p>
                <p className="text-slate-500">Feature: {b.relatedFeature} · Assigned: {b.assignedPerson} · Due {b.resolutionDeadline}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={b.severity === 'CRITICAL' ? 'danger' : 'warning'} size="sm">{b.severity}</Badge>
                {role !== 'admin' && (
                  <select
                    value={b.status}
                    onChange={(e) => updateBugStatus(b.id, e.target.value as BugStatus)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px]"
                  >
                    {(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'FIXED', 'TESTING', 'CLOSED', 'REOPENED'] as BugStatus[]).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </MonitoringLayout>
  );
};

export const ResourceMonitoringPage: React.FC = () => {
  const { projectId } = useMonitoringScope();
  const { state } = useMonitoring();
  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const resources = state.resources.filter((r) => r.projectId === effId);

  return (
    <MonitoringLayout title="Resource & Team Allocation Monitoring">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {resources.map((r) => {
          const pct = Math.round((r.completedTasksCount / Math.max(1, r.assignedTasksCount)) * 100);
          return (
            <Card key={r.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-brand-500" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{r.name}</h3>
                </div>
                <Badge variant="success" size="sm">{r.availabilityPercent}% Avail</Badge>
              </div>
              <p className="text-xs text-slate-500">{r.role}</p>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Tasks Completed</span>
                  <span className="font-bold">{r.completedTasksCount}/{r.assignedTasksCount} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-brand-500" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 pt-1">
                  Weekly Workload: {r.loggedHours}h / {r.weeklyCapacityHours}h · Pending: {r.pendingTasksCount}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </MonitoringLayout>
  );
};

export const RiskMonitoringPage: React.FC = () => {
  const { projectId, role, snapshot } = useMonitoringScope();
  const { state, addRisk, updateRiskStatus, addIssue, resolveIssue } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const risks = state.risks.filter((r) => r.projectId === effId);
  const issues = state.issues.filter((i) => i.projectId === effId);

  const [riskTitle, setRiskTitle] = useState('');
  const [riskCat, setRiskCat] = useState<RiskCategory>('SCHEDULE');
  const [prob, setProb] = useState<RiskLevel>('HIGH');
  const [mitigation, setMitigation] = useState('');
  const [issueTitle, setIssueTitle] = useState('');

  const handleAddRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riskTitle.trim()) return;
    addRisk({
      projectId: effId,
      title: riskTitle.trim(),
      description: 'Identified from Risk Monitoring register.',
      category: riskCat,
      probability: prob,
      impact: 'HIGH',
      responsiblePerson: currentUser.name,
      mitigationPlan: mitigation.trim() || 'Escalate daily check-ins.',
      status: 'OPEN',
    });
    setRiskTitle('');
    setMitigation('');
  };

  return (
    <MonitoringLayout title="Risk Register & Issue Tracking">
      <Card className="p-4 border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 flex items-start gap-3">
        <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-extrabold text-rose-800 dark:text-rose-200">
            PROJECT RISK ALERT: {snapshot.highRisksCount > 0 ? 'HIGH' : 'CONTROLLED'}
          </p>
          <p className="text-rose-700 dark:text-rose-300">
            Backend integration carries a high schedule risk while dependent task MT-6 remains blocked. Current AI estimate places completion ~6 days beyond original baseline unless mitigated.
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" /> Risk Register (Potential Threats)
          </h3>
          {role !== 'admin' && (
            <form onSubmit={handleAddRisk} className="space-y-2 text-xs">
              <input type="text" value={riskTitle} onChange={(e) => setRiskTitle(e.target.value)} placeholder="Risk Title..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" required />
              <div className="grid grid-cols-2 gap-2">
                <select value={riskCat} onChange={(e) => setRiskCat(e.target.value as RiskCategory)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
                  {(['SCHEDULE', 'BUDGET', 'TECHNICAL', 'QUALITY', 'COMMUNICATION', 'RESOURCE', 'SECURITY', 'SCOPE'] as RiskCategory[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select value={prob} onChange={(e) => setProb(e.target.value as RiskLevel)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
                  <option value="HIGH">High Prob</option>
                  <option value="MEDIUM">Medium Prob</option>
                  <option value="LOW">Low Prob</option>
                </select>
              </div>
              <input type="text" value={mitigation} onChange={(e) => setMitigation(e.target.value)} placeholder="Mitigation plan..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              <Button type="submit" size="sm" variant="primary">Register Risk</Button>
            </form>
          )}
          <div className="space-y-2 text-xs">
            {risks.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold">{r.title}</span>
                  <Badge variant={r.status === 'RESOLVED' ? 'success' : r.probability === 'HIGH' ? 'danger' : 'warning'} size="sm">
                    {r.status} ({r.riskScore})
                  </Badge>
                </div>
                <p className="text-slate-500">{r.category} · Mitigation: {r.mitigationPlan}</p>
                {role !== 'admin' && r.status !== 'RESOLVED' && (
                  <Button size="sm" variant="outline" onClick={() => updateRiskStatus(r.id, 'RESOLVED')}>Mark Resolved</Button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Active Issues Log (Existing Problems)</h3>
          {role !== 'admin' && (
            <div className="flex gap-2 text-xs">
              <input type="text" value={issueTitle} onChange={(e) => setIssueTitle(e.target.value)} placeholder="Log active blocker issue..." className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              <Button size="sm" variant="secondary" onClick={() => {
                if (!issueTitle.trim()) return;
                addIssue({ projectId: effId, title: issueTitle.trim(), description: 'Active blocker logged.', reportedBy: currentUser.name, priority: 'HIGH', assignedPerson: 'Swaraj Gondchawar', resolutionDeadline: '2026-12-01' });
                setIssueTitle('');
              }}>Log Issue</Button>
            </div>
          )}
          <div className="space-y-2 text-xs">
            {issues.map((iss) => (
              <div key={iss.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">{iss.id}: {iss.title}</span>
                  <Badge variant={iss.status === 'RESOLVED' ? 'success' : 'danger'} size="sm">{iss.status}</Badge>
                </div>
                <p className="text-slate-500">Assigned: {iss.assignedPerson} · Due: {iss.resolutionDeadline}</p>
                {role !== 'admin' && iss.status !== 'RESOLVED' && (
                  <Button size="sm" variant="outline" onClick={() => resolveIssue(iss.id, 'Verified resolution in sprint build.')}>Resolve Issue</Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <AIInsightPanel
        title="AI Risk Early-Warning Recommendation"
        verifiedFacts={[`Open Critical Bugs: ${snapshot.criticalBugs}`, `Blocked Tasks: ${snapshot.blockedTasksCount}`]}
        predictions={['AI Advisory: Clear payment webhook blockers before running final UAT suite to avoid milestone slip.']}
      />
    </MonitoringLayout>
  );
};
