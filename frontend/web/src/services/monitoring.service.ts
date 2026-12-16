import type {
  ApiResponse,
  BugReportRecord,
  EvmMetrics,
  MonitoringFeature,
  MonitoringTask,
  ProjectBaselineRecord,
  ProjectHealthEvaluation,
  RiskRegisterItem,
} from '@skillbridge/shared';
import { apiClient, liveApiCall, unwrapApiResponse, type ServiceResult } from '@/services/api';

export interface AiMonitoringQueryResult {
  question: string;
  answer: string;
  verifiedFacts: string[];
  aiPredictions: string[];
  recommendedActions: string[];
}

export interface MonitoringReportArtifact {
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  generatedAt: string;
  title: string;
  verifiedFacts: string[];
  aiEstimates: string[];
  sections: Array<{ heading: string; bullets: string[] }>;
}

export const monitoringService = {
  async getBaseline(
    projectId: number,
    fallback: () => ProjectBaselineRecord
  ): Promise<ServiceResult<ProjectBaselineRecord>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<ProjectBaselineRecord>>(
          `/projects/${projectId}/monitoring/baseline`,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async askMonitoringAssistant(
    projectId: number,
    question: string,
    context: {
      overallProgress: number;
      timeElapsedPercent: number;
      budgetUtilizedPercent: number;
      remainingBudget: number;
      currencySymbol: string;
      baseline: ProjectBaselineRecord;
      health: ProjectHealthEvaluation;
      evm: EvmMetrics;
      features: MonitoringFeature[];
      tasks: MonitoringTask[];
      bugs: BugReportRecord[];
      risks: RiskRegisterItem[];
    }
  ): Promise<ServiceResult<AiMonitoringQueryResult>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<AiMonitoringQueryResult>>(
          `/projects/${projectId}/monitoring/ai/query`,
          { question },
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      () => synthesizeLocalAssistantAnswer(question, context)
    );
  },

  generateStructuredReport(
    period: 'DAILY' | 'WEEKLY' | 'MONTHLY',
    context: {
      projectTitle: string;
      overallProgress: number;
      budgetUtilizedPercent: number;
      timeElapsedPercent: number;
      completedTasks: number;
      totalTasks: number;
      completedFeatures: number;
      totalFeatures: number;
      openBugs: number;
      criticalBugs: number;
      highRisks: number;
      evm: EvmMetrics;
      health: ProjectHealthEvaluation;
    }
  ): MonitoringReportArtifact {
    const nowLabel = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    if (period === 'DAILY') {
      return {
        period,
        generatedAt: nowLabel,
        title: `Daily Monitoring Brief — ${context.projectTitle}`,
        verifiedFacts: [
          `Tasks completed: ${context.completedTasks} of ${context.totalTasks}`,
          `Open bugs: ${context.openBugs} (${context.criticalBugs} Critical)`,
          `Verified Project Health: ${context.health.label} (${context.health.score}/100)`,
        ],
        aiEstimates: [
          context.evm.spi < 0.9
            ? 'Estimate: Unblocking dependent backend tasks today can recover ~2 schedule days.'
            : 'Estimate: Daily velocity aligns with target sprint burndown.',
        ],
        sections: [
          {
            heading: 'Today’s Progress & Blockers',
            bullets: [
              `Overall completion stands at ${context.overallProgress}% across active deliverables.`,
              `Budget utilization verified at ${context.budgetUtilizedPercent}%.`,
              context.health.reasons[0] || 'No critical blockers raised today.',
            ],
          },
        ],
      };
    }

    if (period === 'WEEKLY') {
      return {
        period,
        generatedAt: nowLabel,
        title: `Weekly Executive Control Report — ${context.projectTitle}`,
        verifiedFacts: [
          `Overall Progress: ${context.overallProgress}% | Time Elapsed: ${context.timeElapsedPercent}%`,
          `Features Delivered: ${context.completedFeatures}/${context.totalFeatures}`,
          `EVM Indexes: SPI = ${context.evm.spi}, CPI = ${context.evm.cpi}`,
        ],
        aiEstimates: [
          context.evm.spi < 0.92
            ? 'Prediction: Current SPI below 0.92 projects ~6 days schedule slippage unless payment/API blockers clear.'
            : 'Prediction: Project likely completes within revised milestone window.',
        ],
        sections: [
          {
            heading: 'Schedule, Budget & Feature Summary',
            bullets: [
              `Schedule Variance (SV): ${context.evm.sv.toLocaleString()} (${context.evm.scheduleInterpretation})`,
              `Cost Variance (CV): ${context.evm.cv.toLocaleString()} (${context.evm.costInterpretation})`,
              `Active High Risks: ${context.highRisks} | Open Bugs: ${context.openBugs}`,
            ],
          },
          {
            heading: 'Next Week Priorities (AI Recommended)',
            bullets: [
              'Prioritize blocked/dependent critical-path tasks before launching new UI polish.',
              'Review open deliverables and approve verified QA test cases.',
            ],
          },
        ],
      };
    }

    return {
      period,
      generatedAt: nowLabel,
      title: `Monthly Governance & EVM Audit — ${context.projectTitle}`,
      verifiedFacts: [
        `Cumulative EV: ${context.evm.ev.toLocaleString()} vs PV: ${context.evm.pv.toLocaleString()} vs AC: ${context.evm.ac.toLocaleString()}`,
        `Cumulative Milestone & Feature Progress: ${context.overallProgress}%`,
      ],
      aiEstimates: [
        `Projected Cost Efficiency (CPI ${context.evm.cpi}): ${context.evm.costInterpretation}.`,
        'AI Recommendation: Retain immutable baseline comparisons on any upcoming Change Requests.',
      ],
      sections: [
        {
          heading: 'Executive Performance & Quality Posture',
          bullets: [
            `Health Status: ${context.health.label} (${context.health.score}/100)`,
            ...context.health.reasons,
          ],
        },
      ],
    };
  },
};

function synthesizeLocalAssistantAnswer(
  question: string,
  ctx: {
    overallProgress: number;
    timeElapsedPercent: number;
    budgetUtilizedPercent: number;
    remainingBudget: number;
    currencySymbol: string;
    baseline: ProjectBaselineRecord;
    health: ProjectHealthEvaluation;
    evm: EvmMetrics;
    features: MonitoringFeature[];
    tasks: MonitoringTask[];
    bugs: BugReportRecord[];
    risks: RiskRegisterItem[];
  }
): AiMonitoringQueryResult {
  const q = question.toLowerCase();
  const blocked = ctx.tasks.filter((t) => t.status === 'BLOCKED');
  const incompleteFeatures = ctx.features.filter((f) => f.status !== 'APPROVED');
  const openRisks = ctx.risks.filter((r) => r.status !== 'RESOLVED');
  const overdue = ctx.tasks.filter((t) => t.actualDurationDays > t.expectedDurationDays);

  const verifiedFacts = [
    `Overall Progress: ${ctx.overallProgress}% | Time Elapsed: ${ctx.timeElapsedPercent}% | Budget Utilized: ${ctx.budgetUtilizedPercent}%`,
    `Health Status: ${ctx.health.label} (${ctx.health.score}/100) | SPI: ${ctx.evm.spi} | CPI: ${ctx.evm.cpi}`,
    `Blocked Tasks: ${blocked.length} | Incomplete Features: ${incompleteFeatures.length} | Open Risks: ${openRisks.length}`,
  ];

  let answer = `Verified Project Status is ${ctx.health.label} (${ctx.overallProgress}% overall progress across ${ctx.tasks.length} tasks and ${ctx.features.length} features, with ${ctx.currencySymbol}${ctx.remainingBudget.toLocaleString()} remaining contractual budget).`;

  if (q.includes('delay') || q.includes('behind') || q.includes('completion') || q.includes('time')) {
    const estDelay = ctx.evm.spi < 0.9 ? 6 : 2;
    answer = `Based on verified EVM schedule index SPI = ${ctx.evm.spi} and ${overdue.length} delayed task(s), the project is currently behind planned pace (${ctx.timeElapsedPercent}% time elapsed vs ${ctx.overallProgress}% progress). Estimated completion delay: ~${estDelay} days beyond ${ctx.baseline.revisedDeadline} unless blocked tasks clear.`;
  } else if (q.includes('feature') || q.includes('incomplete')) {
    answer = `${incompleteFeatures.length} features remain incomplete: ${incompleteFeatures.map((f) => `${f.title} (${f.progressPercent}%)`).join(', ') || 'None — all features completed'}.`;
  } else if (q.includes('budget') || q.includes('cost') || q.includes('money') || q.includes('spent')) {
    answer = `${ctx.budgetUtilizedPercent}% of the contractual budget is utilized, leaving ${ctx.currencySymbol}${ctx.remainingBudget.toLocaleString()} remaining. EVM Cost Variance is ${ctx.evm.cv >= 0 ? '+' : ''}${ctx.currencySymbol}${ctx.evm.cv.toLocaleString()} (CPI = ${ctx.evm.cpi}).`;
  } else if (q.includes('block') || q.includes('task')) {
    answer =
      blocked.length > 0
        ? `Currently ${blocked.length} task(s) are BLOCKED: ${blocked.map((b) => b.title).join(', ')}.`
        : 'Zero tasks are currently marked BLOCKED.';
  } else if (q.includes('risk') || q.includes('why')) {
    answer = `Project health is ${ctx.health.label} because: ${ctx.health.reasons.join(' ')}`;
  }

  return {
    question,
    answer,
    verifiedFacts,
    aiPredictions: [
      `AI Estimate: Schedule variance trend suggests ~${ctx.evm.spi < 0.9 ? '4-6 days' : '0-2 days'} buffer needed around payment/testing gates.`,
      'Reminder: AI predictions are advisory estimates and never alter budgets or escrow releases autonomously.',
    ],
    recommendedActions: [
      blocked.length > 0
        ? `Unblock prerequisite dependency for "${blocked[0].title}".`
        : 'Maintain daily time logging and milestone deliverable previews.',
      ctx.bugs.some((b) => b.severity === 'CRITICAL' && b.status !== 'CLOSED')
        ? 'Assign immediate hotfix owner to open Critical bug before milestone review.'
        : 'Run regression tests on approved features prior to next milestone release.',
    ],
  };
}
