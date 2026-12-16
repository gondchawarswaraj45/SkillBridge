import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldAlert, Sparkles, Sliders, ClipboardList } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/StatCard';
import { useApp } from '@/context/AppContext';
import { usePlatform, AiConfigSettings } from '@/context/PlatformContext';

const AI_USAGE_DATA = [
  { feature: 'Matching', requests: 4820, avgMs: 240 },
  { feature: 'Scam Scan', requests: 3910, avgMs: 185 },
  { feature: 'Resume AI', requests: 2740, avgMs: 620 },
  { feature: 'Proposal AI', requests: 2150, avgMs: 540 },
  { feature: 'Scope Gen', requests: 1680, avgMs: 490 },
  { feature: 'Meet Sync', requests: 940, avgMs: 710 },
];

const MATCH_DISTRIBUTION = [
  { band: '90-100% Fit', value: 42 },
  { band: '75-89% Fit', value: 36 },
  { band: '60-74% Fit', value: 16 },
  { band: '<60% Fit', value: 6 },
];

const PIE_COLORS = ['#10b981', '#4f46e5', '#f59e0b', '#94a3b8'];

export const AdminAiMonitoringPage: React.FC = () => {
  const { aiHistory } = usePlatform();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-6 h-6 text-brand-500" /> AI Operations &amp; Health Monitoring
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect request volume, model latency, feature adoption, and active AI guardrails across SkillBridge.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/ai-monitoring/scams"><Button size="sm" variant="outline">Scam Feed</Button></Link>
            <Link to="/admin/ai-monitoring/matching"><Button size="sm" variant="outline">Matching Analytics</Button></Link>
            <Link to="/admin/ai-settings"><Button size="sm" variant="primary">AI Config</Button></Link>
            <Link to="/admin/ai-logs"><Button size="sm" variant="outline">Usage Logs</Button></Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total AI Requests" value={(16240 + aiHistory.length).toLocaleString()} change="+19.2%" isPositive={true} />
          <StatCard title="Success Rate" value="99.4%" change="18 failed" isPositive={true} />
          <StatCard title="Avg Response Time" value="412 ms" change="-34ms" isPositive={true} />
          <StatCard title="Est. Compute Units" value="2.84M" change="Within Quota" isPositive={true} />
        </div>

        <Card className="p-6 space-y-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            AI Requests by SkillBridge Module
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AI_USAGE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="feature" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="requests" name="Requests" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminAiScamsPage: React.FC = () => {
  const { currentUser, flaggedAccounts, securityReports, suspendAccount, dismissFlag } = useApp();
  const { addAuditLog } = usePlatform();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-500" /> AI Scam &amp; Heuristic Monitoring
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time NLP classification of off-platform solicitation, fake test-work lures, and synthetic bids.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Active Heuristic Flags" value={String(flaggedAccounts.filter((f) => f.status === 'ACTIVE').length)} change="High Priority" isPositive={false} />
          <StatCard title="User Scam Escalations" value={String(securityReports.length)} change="Synced Queue" isPositive={true} />
          <StatCard title="Auto-Blocked Briefs" value="14" change="Past 7 days" isPositive={true} />
        </div>

        <div className="space-y-4">
          {flaggedAccounts.map((acc) => (
            <Card key={acc.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={acc.riskLevel === 'HIGH' ? 'danger' : 'warning'} size="sm">{acc.riskLevel} RISK</Badge>
                  <Badge variant="neutral" size="sm">{acc.status}</Badge>
                  <span className="text-xs font-bold text-brand-500">{acc.aiConfidence}</span>
                </div>
                <h3 className="font-extrabold text-sm mt-1">{acc.user} ({acc.role})</h3>
                <p className="text-xs text-slate-500">{acc.reason}</p>
              </div>
              {acc.status === 'ACTIVE' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      dismissFlag(acc.id);
                      addAuditLog(currentUser.name, 'SCAM_FLAG_DISMISSED', acc.user, 'Dismissed AI alert.');
                    }}
                  >
                    Dismiss
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      suspendAccount(acc.id);
                      addAuditLog(currentUser.name, 'SCAM_SUSPENDED', acc.user, 'Suspended flagged entity.');
                    }}
                  >
                    Suspend
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminAiMatchingAnalyticsPage: React.FC = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-500" /> AI Talent Matching Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track recommendation precision scores, shortlist rates, and escrow contract hiring conversion.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Matching Requests" value="4,820" change="+22%" isPositive={true} />
          <StatCard title="Shortlist Conversion" value="38.4%" change="+4.1%" isPositive={true} />
          <StatCard title="Verified Hire Rate" value="24.6%" change="High Fit" isPositive={true} />
        </div>

        <Card className="p-6 space-y-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Recommendation Compatibility Score Distribution
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={MATCH_DISTRIBUTION} dataKey="value" nameKey="band" cx="50%" cy="50%" innerRadius={55} outerRadius={85}>
                  {MATCH_DISTRIBUTION.map((entry, idx) => (
                    <Cell key={entry.band} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminAiSettingsPage: React.FC = () => {
  const { currentUser } = useApp();
  const { aiConfig, updateAiConfig, addAuditLog } = usePlatform();

  const toggleFlag = (key: keyof AiConfigSettings) => {
    const val = !aiConfig[key];
    updateAiConfig({ [key]: val });
    addAuditLog(currentUser.name, 'AI_CONFIG_UPDATED', String(key), `Set ${String(key)} = ${String(val)}`);
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-brand-500" /> AI Feature &amp; Policy Configuration
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control module availability, model tier routing, and rate quotas. Secret credentials remain server-side only.
          </p>
        </div>

        <Card className="divide-y divide-slate-100 dark:divide-slate-800 p-0 overflow-hidden">
          {(
            [
              ['enableMatching', 'AI Talent Matching Engine', 'Compute skill compatibility & rankings'],
              ['enableScamDetection', 'AI Scam & Fraud Guard', 'Score projects & messages for solicitation risk'],
              ['enableResumeAnalyzer', 'AI Resume & CV Analyzer', 'ATS skill parsing and gap feedback'],
              ['enableProposalAssistant', 'AI Proposal Assistant', 'Tailored milestone proposal composer'],
              ['enableProjectGenerator', 'AI Project Scope Generator', 'Automated deliverable & timeline blueprints'],
              ['enableMeetingSummaries', 'AI Meeting Summaries', 'Action-item & decision extraction from calls'],
            ] as const
          ).map(([key, title, desc]) => {
            const on = Boolean(aiConfig[key]);
            return (
              <div key={key} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFlag(key)}
                  className={`relative inline-flex h-6 w-11 rounded-full border-2 border-transparent transition-colors ${
                    on ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                      on ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Active Model Tier</label>
              <select
                value={aiConfig.modelTier}
                onChange={(e) => {
                  const tier = e.target.value as AiConfigSettings['modelTier'];
                  updateAiConfig({ modelTier: tier });
                  addAuditLog(currentUser.name, 'AI_MODEL_UPDATED', 'modelTier', `Changed model tier to ${tier}`);
                }}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
              >
                <option value="gemini-2.5-flash">Fast Inference Tier (Flash)</option>
                <option value="gemini-2.5-pro">Deep Reasoning Tier (Pro)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Daily User Limit</label>
              <input
                type="number"
                value={aiConfig.dailyRequestLimitPerUser}
                onChange={(e) =>
                  updateAiConfig({ dailyRequestLimitPerUser: Math.max(5, Number(e.target.value) || 5) })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Rate Limit / Minute</label>
              <input
                type="number"
                value={aiConfig.rateLimitPerMinute}
                onChange={(e) =>
                  updateAiConfig({ rateLimitPerMinute: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminAiLogsPage: React.FC = () => {
  const { aiHistory } = usePlatform();
  const [query, setQuery] = useState('');

  const rows = aiHistory.filter(
    (h) =>
      !query.trim() ||
      h.toolName.toLowerCase().includes(query.toLowerCase()) ||
      h.inputSummary.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-brand-500" /> AI Execution &amp; Request Logs
          </h1>
        </div>

        <Card className="p-4">
          <input
            type="text"
            placeholder="Filter AI logs by module or payload..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs"
          />
        </Card>

        <Card className="p-0 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Request ID</th>
                <th className="px-5 py-3.5">AI Feature</th>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Summary</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-slate-400">{r.id}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">{r.toolName}</td>
                  <td className="px-5 py-3.5 text-slate-500">{r.timestamp}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 max-w-sm truncate">{r.outputSummary}</td>
                  <td className="px-5 py-3.5"><Badge variant="success" size="sm">SUCCESS</Badge></td>
                  <td className="px-5 py-3.5 font-mono text-slate-500">340ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AdminLayout>
  );
};
