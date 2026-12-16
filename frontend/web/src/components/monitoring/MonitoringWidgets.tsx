import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Square,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { BudgetCategoryItem, EvmMetrics, ProjectHealthEvaluation } from '@skillbridge/shared';
import { useMonitoring } from '@/context/MonitoringContext';

export const ProgressCard: React.FC<{
  label: string;
  value: string;
  sublabel?: string;
  percent?: number;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
}> = ({ label, value, sublabel, percent, tone = 'primary' }) => {
  const barColor =
    tone === 'success'
      ? 'bg-emerald-500'
      : tone === 'warning'
      ? 'bg-amber-500'
      : tone === 'danger'
      ? 'bg-rose-500'
      : 'bg-brand-500';

  return (
    <Card className="p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {percent !== undefined && (
          <Badge variant={tone === 'neutral' ? 'secondary' : tone} size="sm">
            {percent}%
          </Badge>
        )}
      </div>
      <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{value}</div>
      {percent !== undefined && (
        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className={`h-full ${barColor} transition-all`} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
        </div>
      )}
      {sublabel && <p className="text-[11px] text-slate-500 dark:text-slate-400">{sublabel}</p>}
    </Card>
  );
};

export const ProjectHealthCard: React.FC<{ health: ProjectHealthEvaluation }> = ({ health }) => {
  const styles =
    health.status === 'GREEN'
      ? {
          ring: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30',
          badge: 'success' as const,
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
        }
      : health.status === 'YELLOW'
      ? {
          ring: 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30',
          badge: 'warning' as const,
          icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
        }
      : {
          ring: 'border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30',
          badge: 'danger' as const,
          icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
        };

  return (
    <Card className={`p-5 border ${styles.ring} space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {styles.icon}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Computed Project Health Status
            </p>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {health.status} — {health.label}
            </h3>
          </div>
        </div>
        <Badge variant={styles.badge} size="sm">
          Health Score: {health.score}/100
        </Badge>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
          Rule-Based Health Factors &amp; Root Reasons:
        </p>
        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-5">
          {health.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
};

export const BudgetCard: React.FC<{
  originalContract: number;
  revisedContract: number;
  fundedAmount: number;
  releasedAmount: number;
  pendingAmount: number;
  unfundedRemaining: number;
  approvedAdditionalCost: number;
}> = ({
  originalContract,
  revisedContract,
  fundedAmount,
  releasedAmount,
  pendingAmount,
  unfundedRemaining,
  approvedAdditionalCost,
}) => (
  <Card className="p-5 space-y-4">
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
        Contractual Escrow &amp; Budget Ledger
      </h3>
      <Badge variant="secondary" size="sm">INR (₹)</Badge>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
        <span className="text-slate-500 dark:text-slate-400">Original Baseline</span>
        <p className="text-base font-extrabold text-slate-900 dark:text-white">₹{originalContract.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
        <span className="text-indigo-600 dark:text-indigo-300">Revised Value</span>
        <p className="text-base font-extrabold text-indigo-700 dark:text-indigo-200">₹{revisedContract.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40">
        <span className="text-blue-600 dark:text-blue-300">Funded Milestones</span>
        <p className="text-base font-extrabold text-blue-700 dark:text-blue-200">₹{fundedAmount.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
        <span className="text-emerald-600 dark:text-emerald-300">Released Payments</span>
        <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-200">₹{releasedAmount.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40">
        <span className="text-amber-600 dark:text-amber-300">Pending Escrow</span>
        <p className="text-base font-extrabold text-amber-700 dark:text-amber-200">₹{pendingAmount.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
        <span className="text-slate-500 dark:text-slate-400">Unfunded + Add-on</span>
        <p className="text-base font-extrabold text-slate-900 dark:text-white">
          ₹{unfundedRemaining.toLocaleString()} (+₹{approvedAdditionalCost.toLocaleString()})
        </p>
      </div>
    </div>
  </Card>
);

export const BudgetChart: React.FC<{ categories: BudgetCategoryItem[] }> = ({ categories }) => (
  <Card className="p-5 space-y-3">
    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
      Planned Cost vs. Actual Cost by Category
    </h3>
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={categories}>
          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
          <XAxis dataKey="category" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="plannedCost" name="Planned (₹)" fill="#5146E5" radius={[6, 6, 0, 0]} />
          <Bar dataKey="actualCost" name="Actual (₹)" fill="#10B981" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </Card>
);

export const EvmCalculatorCard: React.FC<{ evm: EvmMetrics }> = ({ evm }) => (
  <Card className="p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-brand-500" />
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Earned Value Management (EVM) Performance Index
        </h3>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={evm.spi >= 0.92 ? 'success' : 'warning'} size="sm">
          SPI: {evm.spi}
        </Badge>
        <Badge variant={evm.cpi >= 0.92 ? 'success' : 'warning'} size="sm">
          CPI: {evm.cpi}
        </Badge>
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
        <span className="text-slate-500">Planned Value (PV)</span>
        <p className="text-sm font-extrabold text-slate-900 dark:text-white">₹{evm.pv.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
        <span className="text-slate-500">Earned Value (EV)</span>
        <p className="text-sm font-extrabold text-slate-900 dark:text-white">₹{evm.ev.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
        <span className="text-slate-500">Actual Cost (AC)</span>
        <p className="text-sm font-extrabold text-slate-900 dark:text-white">₹{evm.ac.toLocaleString()}</p>
      </div>
      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30">
        <span className="text-amber-600 dark:text-amber-300">Schedule Var (SV)</span>
        <p className="text-sm font-extrabold text-amber-700 dark:text-amber-200">
          {evm.sv >= 0 ? '+' : ''}₹{evm.sv.toLocaleString()}
        </p>
      </div>
      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30">
        <span className="text-rose-600 dark:text-rose-300">Cost Var (CV)</span>
        <p className="text-sm font-extrabold text-rose-700 dark:text-rose-200">
          {evm.cv >= 0 ? '+' : ''}₹{evm.cv.toLocaleString()}
        </p>
      </div>
    </div>

    <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
      <span><strong>Schedule:</strong> {evm.scheduleInterpretation}</span>
      <span><strong>Cost:</strong> {evm.costInterpretation}</span>
    </div>
  </Card>
);

export const AIInsightPanel: React.FC<{
  title: string;
  verifiedFacts: string[];
  predictions: string[];
  actionSlot?: React.ReactNode;
}> = ({ title, verifiedFacts, predictions, actionSlot }) => (
  <Card className="p-5 border border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/20 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-brand-500" />
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{title}</h3>
      </div>
      <Badge variant="primary" size="sm">Verified Facts vs AI Estimates</Badge>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
        <p className="font-bold text-emerald-600 dark:text-emerald-400">Verified Project Records</p>
        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
          {verifiedFacts.map((f, idx) => (
            <li key={idx}>{f}</li>
          ))}
        </ul>
      </div>
      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
        <p className="font-bold text-amber-600 dark:text-amber-400">AI Predictive Estimates (Advisory)</p>
        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
          {predictions.map((p, idx) => (
            <li key={idx}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
    {actionSlot}
  </Card>
);

export const TimeTrackingWidget: React.FC<{
  projectId: number;
  tasks: Array<{ id: string; title: string }>;
  readOnly?: boolean;
}> = ({ projectId, tasks, readOnly = false }) => {
  const { activeTimer, startTimer, pauseTimer, resumeTimer, stopTimerAndSaveLog } = useMonitoring();
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id || 'MT-5');
  const [note, setNote] = useState('');

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (readOnly) {
    return (
      <Card className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Clock className="w-4 h-4 text-brand-500" />
          <span>Client Read-Only Timer Oversight (Approve hourly time logs below).</span>
        </div>
        {activeTimer && (
          <Badge variant="success" size="sm">
            Freelancer Live Timer: {formatTimer(activeTimer.accumulatedSeconds)}
          </Badge>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-brand-500" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Live Task Time Tracker
          </h3>
        </div>
        <div className="text-lg font-mono font-extrabold text-brand-600 dark:text-brand-300">
          {activeTimer ? formatTimer(activeTimer.accumulatedSeconds) : '00:00:00'}
        </div>
      </div>

      {!activeTimer ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              const found = tasks.find((t) => t.id === selectedTaskId);
              startTimer(projectId, selectedTaskId, found?.title || 'Project Task');
            }}
          >
            <Play className="w-3.5 h-3.5" /> Start Timer
          </Button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`Work notes for "${activeTimer.taskTitle}"...`}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
          {activeTimer.isPaused ? (
            <Button size="sm" variant="secondary" onClick={resumeTimer}>
              <Play className="w-3.5 h-3.5" /> Resume
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={pauseTimer}>
              <Pause className="w-3.5 h-3.5" /> Pause
            </Button>
          )}
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              stopTimerAndSaveLog(note);
              setNote('');
            }}
          >
            <Square className="w-3.5 h-3.5" /> Stop &amp; Save
          </Button>
        </div>
      )}
    </Card>
  );
};
