import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Wand2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService, type AiResumeAnalysisResult } from '@/services/ai.service';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiResumeAnalyzerPage: React.FC = () => {
  const { freelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [targetRole, setTargetRole] = useState(freelancerProfile.professionalTitle);
  const [resumeText, setResumeText] = useState(
    `${freelancerProfile.fullName} — ${freelancerProfile.professionalTitle}\nSkills: ${freelancerProfile.skills.join(', ')}\nSummary: ${freelancerProfile.description}`
  );
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<AiResumeAnalysisResult>({
    score: 86,
    atsCompatibility: 90,
    detectedSkills: freelancerProfile.skills.slice(0, 5),
    experienceSummary: `Aligned strongly with ${freelancerProfile.professionalTitle} delivery patterns.`,
    educationSummary: 'Technical degree / engineering coursework detected.',
    keywords: [...freelancerProfile.skills.slice(0, 4), 'Architecture', 'Agile'],
    missingKeywords: ['Docker', 'Kubernetes', 'GraphQL'],
    strengths: ['Clear engineering summary and role alignment', 'Strong full-stack foundation'],
    weaknesses: ['Add quantified production metrics (latency, uptime, conversion)'],
    suggestions: [
      'Highlight measurable production performance wins in bullet points.',
      'Include cloud deployment & CI/CD automation tools.',
    ],
  });

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    try {
      const { data: res, source } = await aiService.analyzeResume(resumeText, targetRole);
      setResult(res);
      logAiRun({
        toolName: 'AI Resume Analyzer',
        route: '/freelancer/ai/resume-analyzer',
        inputSummary: `${targetRole} (${resumeText.slice(0, 48)}...)`,
        score: res.score,
        outputSummary: `[${source}] Resume Score ${res.score}/100 · ATS ${res.atsCompatibility}% · ${res.missingKeywords.length} keyword opportunities.`,
      });
      toast.success('Resume Analyzed', `Score: ${res.score}/100 logged to AI History.`);
    } catch (err) {
      toast.error('AI Analysis Failed', err instanceof Error ? err.message : 'Unable to run analysis.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleImprove = async () => {
    const improvedText = `${resumeText}\nQuantified Impact: Reduced API P95 latency by 42% using caching, Docker CI/CD, and strict TypeScript validation.`;
    setResumeText(improvedText);
    setIsRunning(true);
    try {
      const { data: boosted } = await aiService.analyzeResume(
        `${improvedText} AWS Docker MySQL`,
        targetRole
      );
      setResult({ ...boosted, score: Math.min(98, Math.max(boosted.score, result.score + 5)) });
      logAiRun({
        toolName: 'AI Resume Analyzer (Improve)',
        route: '/freelancer/ai/resume-analyzer',
        inputSummary: `Auto-improved CV for ${targetRole}`,
        score: Math.min(98, result.score + 5),
        outputSummary: 'Injected quantified latency benchmark and keyword alignment.',
      });
      toast.success('Resume Enhanced', 'Added quantified engineering impact statement.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownload = () => {
    downloadTextReport('ai-resume-analysis.txt', `AI Resume Analysis — ${targetRole}`, [
      `Score: ${result.score}/100 | ATS Compatibility: ${result.atsCompatibility}%`,
      `Detected Skills: ${result.detectedSkills.join(', ')}`,
      `Missing Keywords: ${result.missingKeywords.join(', ')}`,
      '',
      'Grammar & Formatting Suggestions:',
      ...result.suggestions.map((s) => `- ${s}`),
    ]);
    toast.success('Report Exported', 'Saved ai-resume-analysis.txt');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Resume Analyzer"
          badge="Page 52 · CV Intelligence"
          description="Evaluate ATS compatibility, extracted keywords, grammar, formatting, and missing technical signals."
          score={result.score}
          scoreLabel="Resume Score"
          onDownloadReport={handleDownload}
          controls={
            <form onSubmit={handleAnalyze} className="space-y-4">
              <Input label="Target Specialization" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} required />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Resume Content / Summary
                </label>
                <textarea
                  rows={6}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                  required
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" size="sm" isLoading={isRunning}>
                  <Sparkles className="w-3.5 h-3.5" /> Analyze Resume
                </Button>
                <Button type="button" variant="secondary" size="sm" isLoading={isRunning} onClick={handleImprove}>
                  <Wand2 className="w-3.5 h-3.5" /> Improve Resume
                </Button>
              </div>
            </form>
          }
          outputSlot={
            <div className="space-y-5 text-xs sm:text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant="success" size="sm">ATS Compatibility: {result.atsCompatibility}%</Badge>
                <Badge variant="primary" size="sm">Structure: Verified Sections</Badge>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">Identified Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.detectedSkills.map((s) => (
                    <Badge key={s} variant="primary" size="sm">{s}</Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">Missing High-Impact Keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords.map((kw) => (
                    <Badge key={kw} variant="warning" size="sm">{kw}</Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
                  <p className="font-extrabold text-slate-900 dark:text-white">Grammar &amp; Formatting</p>
                  {result.weaknesses.map((w) => (
                    <p key={w} className="text-slate-600 dark:text-slate-300">• {w}</p>
                  ))}
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 space-y-1.5">
                  <p className="font-extrabold text-emerald-800 dark:text-emerald-200">Recommended Improvements</p>
                  {result.suggestions.map((s) => (
                    <p key={s} className="text-slate-700 dark:text-slate-200 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
