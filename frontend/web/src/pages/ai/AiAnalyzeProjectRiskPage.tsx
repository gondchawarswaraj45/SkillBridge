import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  AlertOctagon,
  Flag,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { SecurityShell } from '@/pages/ai/SecurityShell';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { BackButton } from '@/components/common/BackButton';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService, AiRateLimitError } from '@/services/ai.service';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

interface RiskDiagnosticOutput {
  riskScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  suspiciousWording: string[];
  unusualPaymentFlags: string[];
  redFlags: string[];
  recommendations: string[];
}

export const AiAnalyzeProjectRiskPage: React.FC = () => {
  const { jobs } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState('Full-Stack Fintech Escrow Integration');
  const [clientName, setClientName] = useState('Apex Financial Labs');
  const [clientVerified, setClientVerified] = useState<'VERIFIED' | 'UNVERIFIED_NEW'>('VERIFIED');
  const [budget, setBudget] = useState('3500');
  const [description, setDescription] = useState(
    'We need a Spring Boot + React engineer to build milestone APIs and clean reporting dashboards using SkillBridge Escrow.'
  );
  const [requirements, setRequirements] = useState(
    'Weekly staging builds, unit test coverage > 80%, milestone sign-off before payouts.'
  );
  const [result, setResult] = useState<RiskDiagnosticOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const runAnalysis = async () => {
    const numericBudget = Number(budget) || 0;
    const combinedText = `${description}\n${requirements}`;
    setIsAnalyzing(true);
    try {
      const { data: base, source } = await aiService.analyzeProjectScamRisk(
        combinedText,
        numericBudget
      );

    const paymentKeywords = [
      'wire transfer',
      'crypto only',
      'gift card',
      'outside platform',
      'telegram',
      'whatsapp',
      'paypal direct',
      'western union',
    ];
    const combinedLower = combinedText.toLowerCase();
    const paymentFlags = paymentKeywords
      .filter((k) => combinedLower.includes(k))
      .map((k) => `Detected payment bypass trigger: "${k}"`);

    if (combinedLower.includes('free test work') || combinedLower.includes('unpaid trial')) {
      paymentFlags.push('Requests unpaid sample or free test work prior to contract');
    }
    if (numericBudget > 0 && numericBudget < 100) {
      paymentFlags.push(`Extremely low budget ($${numericBudget}) disproportionate to engineering scope`);
    }

    const extraClientPenalty = clientVerified === 'UNVERIFIED_NEW' ? 18 : 0;
    const finalScore = Math.min(99, base.riskScore + extraClientPenalty + paymentFlags.length * 6);
    const severity: 'LOW' | 'MEDIUM' | 'HIGH' =
      finalScore >= 65 ? 'HIGH' : finalScore >= 35 ? 'MEDIUM' : 'LOW';

    const redFlags = [...base.redFlags];
    if (clientVerified === 'UNVERIFIED_NEW') {
      redFlags.push(`Client account "${clientName || 'Unknown'}" lacks KYC or payment verification history`);
    }
    if (!requirements.trim()) {
      redFlags.push('Missing concrete deliverable acceptance criteria or milestone structure');
    }

    const recommendations =
      severity === 'LOW'
        ? [
            'Keep milestone escrow funded before kicking off sprints.',
            'Log deliverable reviews inside SkillBridge Workspace for dispute audit protection.',
          ]
        : [
            ...base.recommendations,
            'Insist on verified SkillBridge Escrow funding on every milestone before sharing code.',
          ];

    const computed: RiskDiagnosticOutput = {
      riskScore: finalScore,
      severity,
      suspiciousWording: base.suspiciousWording,
      unusualPaymentFlags:
        paymentFlags.length > 0
          ? paymentFlags
          : ['No direct off-platform payment evasion triggers detected.'],
      redFlags,
      recommendations,
    };

    setResult(computed);
    logAiRun({
      toolName: 'AI Project Risk Analyzer',
      route: '/ai-security/project-analysis',
      inputSummary: `${projectTitle} ($${numericBudget}) — ${clientName}`,
      score: Math.max(0, 100 - finalScore),
      outputSummary: `[${source}] Risk Score ${finalScore}/100 (${severity}) · ${computed.redFlags[0]}`,
    });
    toast.info('Risk Scan Complete', `Calculated risk score: ${finalScore}/100 (${severity})`);
    } catch (err) {
      toast.error(
        'Risk Analysis Blocked',
        err instanceof AiRateLimitError ? err.message : 'Unable to execute project risk scan.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyJobPreset = (jobIdStr: string) => {
    setSelectedJobId(jobIdStr);
    const job = jobs.find((j) => String(j.id) === jobIdStr);
    if (!job) return;
    setProjectTitle(job.title);
    setClientName(job.client);
    setClientVerified('VERIFIED');
    const numericMatch = job.budget.replace(/,/g, '').match(/\d+/);
    setBudget(numericMatch ? numericMatch[0] : '3000');
    setDescription(job.description);
    setRequirements(`Skills: ${job.skills.join(', ')} · Duration: ${job.duration} · Experience: ${job.experience}`);
  };

  const loadSampleRisky = () => {
    setSelectedJobId('');
    setProjectTitle('Urgent Crypto Trading Bot Clone — Immediate Start');
    setClientName('AnonGlobal Holdings');
    setClientVerified('UNVERIFIED_NEW');
    setBudget('40');
    setDescription(
      'Contact our HR lead on Telegram @fast_hiring or WhatsApp right away to start. Full free test work MVP required in 24 hours; payout settled later via crypto only outside platform.'
    );
    setRequirements('No contract upfront; send complete repo via Telegram zip archive.');
  };

  const loadSampleSafe = () => {
    setSelectedJobId('');
    setProjectTitle('Enterprise React Analytics & Escrow Dashboard');
    setClientName('Apex Financial Labs');
    setClientVerified('VERIFIED');
    setBudget('4800');
    setDescription(
      'Looking for an experienced frontend architect to deliver modular charts and TypeScript API integration across 3 funded milestones.'
    );
    setRequirements('Responsive Tailwind UI, unit tests, bi-weekly sprint demos inside SkillBridge.');
  };

  const reportQueryUrl = useMemo(() => {
    const params = new URLSearchParams({
      targetType: 'PROJECT',
      targetName: `${projectTitle} (${clientName})`,
      riskSummary: result
        ? `AI Project Risk Scan flagged Score ${result.riskScore}/100 (${result.severity}). Flags: ${result.redFlags.join('; ')}`
        : '',
    });
    return `/report?${params.toString()}`;
  }, [projectTitle, clientName, result]);

  const handleDownload = () => {
    if (!result) return;
    downloadTextReport(
      `risk-analysis-${Date.now().toString().slice(-4)}.txt`,
      `SkillBridge AI Project Risk Report — ${projectTitle}`,
      [
        `Client: ${clientName} (${clientVerified})`,
        `Budget Evaluated: $${budget}`,
        `Risk Score: ${result.riskScore}/100 (${result.severity})`,
        '',
        'Suspicious Wording:',
        ...(result.suspiciousWording.length ? result.suspiciousWording.map((w) => `- ${w}`) : ['- None']),
        '',
        'Payment Request Flags:',
        ...result.unusualPaymentFlags.map((f) => `- ${f}`),
        '',
        'Red Flags:',
        ...result.redFlags.map((r) => `- ${r}`),
        '',
        'Recommendations:',
        ...result.recommendations.map((rec) => `- ${rec}`),
      ]
    );
    toast.success('Audit Report Downloaded', 'Saved security analysis summary (.txt)');
  };

  return (
    <SecurityShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ScanSearch className="w-6 h-6 text-brand-500" /> AI Project Risk Analyzer
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluate project briefs, budget fairness, and client payment requests for hidden scam indicators before you commit.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={loadSampleSafe}>
              Load Safe Sample
            </Button>
            <Button size="sm" variant="danger" onClick={loadSampleRisky}>
              Load Scam Test Case
            </Button>
          </div>
        </div>

        <AiAssistantPanel
          title="Inspect Brief & Client Parameters"
          badge="Scam Guard Engine"
          description="Select an active marketplace job or paste any custom project specification to compute fraud telemetry."
          score={result?.riskScore}
          scoreLabel="Scam Risk Index"
          onDownloadReport={result ? handleDownload : undefined}
          controls={
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Quick Load Marketplace Project (Optional)
                </label>
                <select
                  value={selectedJobId}
                  onChange={(e) => applyJobPreset(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="">-- Custom Specification --</option>
                  {jobs.map((j) => (
                    <option key={j.id} value={String(j.id)}>
                      {j.title} ({j.client})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Client Information
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client / Company name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Verification Status
                  </label>
                  <select
                    value={clientVerified}
                    onChange={(e) =>
                      setClientVerified(e.target.value as 'VERIFIED' | 'UNVERIFIED_NEW')
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="VERIFIED">Payment &amp; KYC Verified</option>
                    <option value="UNVERIFIED_NEW">Unverified / New Account</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Proposed Budget (USD)
                </label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Project Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste project brief or client chat message..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Requirements &amp; Payment Terms
                </label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Paste requested deliverables, deadlines, or payment demands..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <Button variant="primary" className="w-full" isLoading={isAnalyzing} onClick={runAnalysis}>
                <ScanSearch className="w-4 h-4" /> Run Scam Risk Analysis
              </Button>
            </div>
          }
          outputSlot={
            !result ? (
              <div className="py-16 text-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-brand-500 mx-auto" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Ready to Analyze Project Risk
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Enter a specification or click &ldquo;Load Scam Test Case&rdquo; on the top-right to inspect real-time fraud scoring, suspicious wording detection, and escrow warnings.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Risk Meter */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                      Overall Fraud Risk Assessment
                    </span>
                    <Badge
                      variant={
                        result.severity === 'HIGH'
                          ? 'danger'
                          : result.severity === 'MEDIUM'
                          ? 'warning'
                          : 'success'
                      }
                      size="sm"
                    >
                      {result.severity} RISK ({result.riskScore}/100)
                    </Badge>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        result.severity === 'HIGH'
                          ? 'bg-rose-500'
                          : result.severity === 'MEDIUM'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${result.riskScore}%` }}
                    />
                  </div>
                </div>

                {/* Suspicious Wording */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Suspicious Wording Detected
                  </h4>
                  {result.suspiciousWording.length === 0 ? (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> No blacklisted solicitation phrases found.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {result.suspiciousWording.map((phrase, idx) => (
                        <Badge key={idx} variant="danger" size="sm">
                          &ldquo;{phrase}&rdquo;
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Unusual Payment Requests */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-amber-500" /> Payment &amp; Contract Flags
                  </h4>
                  <ul className="space-y-1.5">
                    {result.unusualPaymentFlags.map((flag, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-700 dark:text-slate-300 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 rounded-lg px-3 py-2"
                      >
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Potential Red Flags */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <AlertOctagon className="w-3.5 h-3.5 text-rose-500" /> Potential Red Flags
                  </h4>
                  <ul className="space-y-1.5">
                    {result.redFlags.map((rf, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendations */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Safety Recommendations
                  </h4>
                  <ul className="space-y-1.5">
                    {result.recommendations.map((rec, i) => (
                      <li key={i} className="text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Report CTA */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Need Trust &amp; Safety to investigate this brief?
                  </span>
                  <Link to={reportQueryUrl}>
                    <Button variant="danger" size="sm">
                      <Flag className="w-3.5 h-3.5" /> Escalate to Scam Report
                    </Button>
                  </Link>
                </div>
              </div>
            )
          }
        />
      </div>
    </SecurityShell>
  );
};
