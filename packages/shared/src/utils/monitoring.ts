import type { EvmMetrics, ProjectHealthEvaluation, ProjectHealthStatus } from '../types/monitoring';

export function computeCostVariance(plannedCost: number, actualCost: number): number {
  return plannedCost - actualCost;
}

export function computeEvmMetrics(
  plannedValue: number,
  earnedValue: number,
  actualCost: number
): EvmMetrics {
  const pv = Math.max(0, plannedValue);
  const ev = Math.max(0, earnedValue);
  const ac = Math.max(0, actualCost);

  const sv = ev - pv;
  const cv = ev - ac;
  const spi = pv > 0 ? Number((ev / pv).toFixed(2)) : 1;
  const cpi = ac > 0 ? Number((ev / ac).toFixed(2)) : 1;

  const scheduleInterpretation =
    spi > 1.02
      ? 'Ahead of baseline schedule'
      : spi >= 0.92
      ? 'On schedule against baseline'
      : 'Behind schedule (needs velocity recovery)';

  const costInterpretation =
    cpi > 1.02
      ? 'Better cost efficiency than planned'
      : cpi >= 0.92
      ? 'Within expected cost threshold'
      : 'Overspending relative to earned progress';

  return {
    pv,
    ev,
    ac,
    sv,
    cv,
    spi,
    cpi,
    scheduleInterpretation,
    costInterpretation,
  };
}

export function evaluateProjectHealth(params: {
  overallProgress: number;
  timeElapsedPercent: number;
  budgetUtilizedPercent: number;
  overdueTasksCount: number;
  criticalBugsCount: number;
  highRisksCount: number;
  blockedTasksCount: number;
  spi: number;
  cpi: number;
}): ProjectHealthEvaluation {
  const reasons: string[] = [];
  let penalty = 0;

  if (params.timeElapsedPercent - params.overallProgress >= 20 || params.spi < 0.8) {
    penalty += 30;
    reasons.push(
      `Schedule lag detected: ${params.timeElapsedPercent}% time elapsed vs ${params.overallProgress}% progress (SPI ${params.spi}).`
    );
  } else if (params.timeElapsedPercent - params.overallProgress >= 10 || params.spi < 0.92) {
    penalty += 16;
    reasons.push(
      `Schedule drift warning: time elapsed (${params.timeElapsedPercent}%) outpaces completion (${params.overallProgress}%).`
    );
  }

  if (params.budgetUtilizedPercent > 95 || params.cpi < 0.82) {
    penalty += 28;
    reasons.push(
      `Budget pressure: ${params.budgetUtilizedPercent}% utilized with CPI ${params.cpi}.`
    );
  } else if (params.budgetUtilizedPercent - params.overallProgress >= 12 || params.cpi < 0.95) {
    penalty += 14;
    reasons.push(
      `Budget burn (${params.budgetUtilizedPercent}%) exceeds delivered progress (${params.overallProgress}%).`
    );
  }

  if (params.criticalBugsCount > 0) {
    penalty += params.criticalBugsCount * 16;
    reasons.push(`${params.criticalBugsCount} open critical severity bug(s) require resolution.`);
  }

  if (params.overdueTasksCount > 0) {
    penalty += params.overdueTasksCount * 7;
    reasons.push(`${params.overdueTasksCount} task(s) are past expected completion dates.`);
  }

  if (params.blockedTasksCount > 0) {
    penalty += params.blockedTasksCount * 6;
    reasons.push(`${params.blockedTasksCount} task(s) are blocked on prerequisite dependencies.`);
  }

  if (params.highRisksCount > 0) {
    penalty += params.highRisksCount * 8;
    reasons.push(`${params.highRisksCount} high-probability/impact risk(s) remain open.`);
  }

  if (reasons.length === 0) {
    reasons.push('Schedule, budget utilization, quality test pass rate, and dependency health are all within target thresholds.');
  }

  const score = Math.max(15, 100 - penalty);
  let status: ProjectHealthStatus = 'GREEN';
  let label: 'Healthy' | 'At Risk' | 'Critical' = 'Healthy';

  if (score < 55 || params.criticalBugsCount >= 2 || params.spi < 0.72) {
    status = 'RED';
    label = 'Critical';
  } else if (score < 82 || params.overdueTasksCount >= 1 || params.highRisksCount >= 1 || params.criticalBugsCount === 1) {
    status = 'YELLOW';
    label = 'At Risk';
  }

  return { status, label, score, reasons };
}
