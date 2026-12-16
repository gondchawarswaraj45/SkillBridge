import React, { useState } from 'react';
import { FileText, Send, Sparkles } from 'lucide-react';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { AIInsightPanel } from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import {
  monitoringService,
  type AiMonitoringQueryResult,
  type MonitoringReportArtifact,
} from '@/services/monitoring.service';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const SAMPLE_QUESTIONS = [
  'What is the current project status?',
  'How many days ahead or behind schedule are we?',
  'Which features are incomplete?',
  'What is the remaining budget?',
  'Which tasks are blocked?',
  'Why is the project marked At Risk?',
];

export const AiMonitoringAssistantPage: React.FC = () => {
  const { projectId, snapshot } = useMonitoringScope();
  const { state } = useMonitoring();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const projFeatures = state.features.filter((f) => f.projectId === effId);
  const projTasks = state.tasks.filter((t) => t.projectId === effId);
  const projBugs = state.bugs.filter((b) => b.projectId === effId);
  const projRisks = state.risks.filter((r) => r.projectId === effId);

  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<AiMonitoringQueryResult | null>(null);
  const [report, setReport] = useState<MonitoringReportArtifact | null>(null);

  const runQuery = async (qText: string) => {
    setQuestion(qText);
    setLoading(true);
    try {
      const res = await monitoringService.askMonitoringAssistant(projectId, qText, {
        overallProgress: snapshot.overallProgress,
        timeElapsedPercent: snapshot.timeElapsedPercent,
        budgetUtilizedPercent: snapshot.budgetUtilizedPercent,
        remainingBudget: snapshot.unfundedRemaining + snapshot.pendingAmount,
        currencySymbol: '₹',
        baseline: snapshot.baseline,
        health: snapshot.health,
        evm: snapshot.evm,
        features: projFeatures,
        tasks: projTasks,
        bugs: projBugs,
        risks: projRisks,
      });
      setAnswer(res.data);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = (period: 'DAILY' | 'WEEKLY' | 'MONTHLY') => {
    const out = monitoringService.generateStructuredReport(period, {
      projectTitle: snapshot.title,
      overallProgress: snapshot.overallProgress,
      budgetUtilizedPercent: snapshot.budgetUtilizedPercent,
      timeElapsedPercent: snapshot.timeElapsedPercent,
      completedTasks: snapshot.completedTasks,
      totalTasks: snapshot.totalTasks,
      completedFeatures: snapshot.completedFeatures,
      totalFeatures: snapshot.totalFeatures,
      openBugs: snapshot.openBugs,
      criticalBugs: snapshot.criticalBugs,
      highRisks: snapshot.highRisksCount,
      evm: snapshot.evm,
      health: snapshot.health,
    });
    setReport(out);
  };

  return (
    <MonitoringLayout title="AI Project Monitoring Assistant & Automated Reports">
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Ask Questions About Project Schedule, Budget, Risks &amp; Deliverables
            </h3>
          </div>
          <Badge variant="secondary" size="sm">Advisory Only · Cannot Modify Contracts</Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void runQuery(q)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (question.trim()) void runQuery(question.trim());
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask AI anything about this project..."
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
          <Button type="submit" variant="primary" isLoading={loading}>
            <Send className="w-4 h-4" /> Ask AI
          </Button>
        </form>
      </Card>

      {answer && (
        <AIInsightPanel
          title={`Answer: "${answer.question}"`}
          verifiedFacts={[answer.answer, ...answer.verifiedFacts]}
          predictions={[...answer.aiPredictions, ...answer.recommendedActions]}
        />
      )}

      {/* Daily / Weekly / Monthly AI Reports */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-500" /> AI Monitoring Status Reports
          </h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => generateReport('DAILY')}>Daily Report</Button>
            <Button size="sm" variant="outline" onClick={() => generateReport('WEEKLY')}>Weekly Report</Button>
            <Button size="sm" variant="primary" onClick={() => generateReport('MONTHLY')}>Monthly Report</Button>
          </div>
        </div>

        {report && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{report.title}</h4>
              <Badge variant="secondary" size="sm">{report.generatedAt}</Badge>
            </div>
            <div>
              <p className="font-bold text-emerald-600">Verified Project Records:</p>
              <ul className="list-disc pl-4 space-y-0.5">{report.verifiedFacts.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </div>
            <div>
              <p className="font-bold text-amber-600">AI Forecasts (Estimates):</p>
              <ul className="list-disc pl-4 space-y-0.5">{report.aiEstimates.map((e, i) => <li key={i}>{e}</li>)}</ul>
            </div>
            {report.sections.map((s, idx) => (
              <div key={idx}>
                <p className="font-bold text-slate-800 dark:text-slate-100">{s.heading}</p>
                <ul className="list-disc pl-4 space-y-0.5">{s.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </MonitoringLayout>
  );
};
