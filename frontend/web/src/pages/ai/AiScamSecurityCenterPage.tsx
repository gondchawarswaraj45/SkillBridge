import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  ScanSearch,
  Flag,
  FileWarning,
  Lock,
  AlertTriangle,
  ArrowRight,
  UserX,
  Briefcase,
} from 'lucide-react';
import { SecurityShell } from '@/pages/ai/SecurityShell';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';

const SECURITY_HEURISTICS = [
  {
    title: 'Off-Platform Payment Solicitation',
    severity: 'HIGH' as const,
    detail:
      'Flags chats or project briefs mentioning Telegram, WhatsApp, crypto transfers, gift cards, or external wire payments designed to bypass SkillBridge Escrow.',
  },
  {
    title: 'Unfunded Free-Work Trap Detection',
    severity: 'HIGH' as const,
    detail:
      'Detects unreasonable sample requests, full production POC asks prior to escrow lock, or artificially low budgets below regional floor rates.',
  },
  {
    title: 'Cloned Portfolio & Identity Spoofing',
    severity: 'MEDIUM' as const,
    detail:
      'Cross-checks GitHub repository hashes, bio similarity, and verification KYC metadata to isolate synthetic or duplicate talent profiles.',
  },
];

const SECURITY_RECOMMENDATIONS = [
  'Never send production source code, database dumps, or admin credentials before a milestone is marked FUNDED in Escrow.',
  'Keep all contracts, change requests, file attachments, and dispute logs strictly inside SkillBridge Workspace.',
  'Run questionable project briefs through the AI Project Risk Analyzer prior to submitting a proposal or committing hours.',
  'Verify client payment history badges and escrow balances before accepting tight turnaround schedules.',
];

export const AiScamSecurityCenterPage: React.FC = () => {
  const { flaggedAccounts, securityReports, jobs } = useApp();

  const openFlagsCount = flaggedAccounts.filter((f) => f.status === 'ACTIVE').length;
  const openReportsCount = securityReports.filter(
    (r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW'
  ).length;

  return (
    <SecurityShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="danger" size="sm">
                <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Trust &amp; AI Security Center
              </Badge>
              <Badge variant="success" size="sm">
                Escrow Guard v2.4 Active
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              AI Scam Detection &amp; Marketplace Security
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Autonomous fraud telemetry scanning project specifications, payment terms, and user accounts to protect talent and enterprise clients.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/ai-security/project-analysis">
              <Button variant="primary" size="md">
                <ScanSearch className="w-4 h-4" /> Analyze a Project
              </Button>
            </Link>
            <Link to="/report">
              <Button variant="danger" size="md">
                <Flag className="w-4 h-4" /> Report Activity
              </Button>
            </Link>
            <Link to="/reports">
              <Button variant="outline" size="md">
                My Reports ({securityReports.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span>Active AI Anomaly Flags</span>
              <UserX className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{openFlagsCount}</p>
            <p className="text-[11px] text-rose-500 font-bold">Under autonomous monitoring</p>
          </Card>

          <Card className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span>Open Scam Reports</span>
              <FileWarning className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{openReportsCount}</p>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-bold">Synced with Admin Queue</p>
          </Card>

          <Card className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span>Scanned Briefs</span>
              <Briefcase className="w-4 h-4 text-brand-500" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{jobs.length}</p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">100% Real-Time Check</p>
          </Card>

          <Card className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span>Escrow Protection Rate</span>
              <Lock className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">99.6%</p>
            <p className="text-[11px] text-slate-500 font-semibold">Zero unverified payouts</p>
          </Card>
        </div>

        {/* Core Modules Launcher */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 flex flex-col justify-between gap-4 border-brand-200 dark:border-brand-900/50">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-brand-600 dark:text-brand-400">
                <ScanSearch className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                AI Project Risk Analyzer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Paste any client brief, budget, or requirement checklist to compute a 0–100 scam risk score, extract off-platform red flags, and inspect wording alerts.
              </p>
            </div>
            <Link to="/ai-security/project-analysis">
              <Button variant="primary" className="w-full justify-between">
                Run Risk Diagnostic <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>

          <Card className="p-6 flex flex-col justify-between gap-4 border-rose-200 dark:border-rose-900/50">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <Flag className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Report Suspicious Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Encountered a phishing solicitation, spoofed profile, or demand for unpaid spec work? File a report with screenshot or log attachments.
              </p>
            </div>
            <Link to="/report">
              <Button variant="danger" className="w-full justify-between">
                File Incident Report <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>

          <Card className="p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                My Reports &amp; Resolutions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Track real-time moderation triage across every ticket you have escalated, including AI severity grades and Trust &amp; Safety outcomes.
              </p>
            </div>
            <Link to="/reports">
              <Button variant="outline" className="w-full justify-between">
                View Submitted Reports <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </div>

        {/* Detection Engines + Live Flagged Accounts Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-6 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> AI Detection Heuristics
            </h2>
            <div className="space-y-3">
              {SECURITY_HEURISTICS.map((h) => (
                <div
                  key={h.title}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{h.title}</span>
                    <Badge variant={h.severity === 'HIGH' ? 'danger' : 'warning'} size="sm">
                      {h.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{h.detail}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-6 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" /> Live Anomaly &amp; Suspicious User Alerts
              </h2>
              <Badge variant="neutral" size="sm">{flaggedAccounts.length} Total</Badge>
            </div>

            <div className="space-y-3">
              {flaggedAccounts.slice(0, 4).map((acc) => (
                <div
                  key={acc.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {acc.user} <span className="font-normal text-slate-400">({acc.role})</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={acc.riskLevel === 'HIGH' ? 'danger' : 'warning'} size="sm">
                        {acc.riskLevel}
                      </Badge>
                      <Badge variant={acc.status === 'ACTIVE' ? 'warning' : 'neutral'} size="sm">
                        {acc.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{acc.reason}</p>
                  <p className="text-[11px] font-bold text-brand-600 dark:text-brand-400">
                    {acc.aiConfidence} · {acc.date}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Security Recommendations Banner */}
        <Card className="p-6 space-y-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold">Marketplace Safety Recommendations</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SECURITY_RECOMMENDATIONS.map((tip, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed flex gap-2.5"
              >
                <span className="font-extrabold text-emerald-400">0{i + 1}.</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </SecurityShell>
  );
};
