import React, { useState } from 'react';
import { CheckCircle2, FolderGit2, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiPortfolioAnalyzer: React.FC = () => {
  const { freelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [focusDomain, setFocusDomain] = useState('Full Stack Architecture');

  const count = freelancerProfile.portfolio.length;
  const baseScore = Math.min(96, 68 + count * 8 + (freelancerProfile.githubUrl ? 8 : 0));

  const [analysis, setAnalysis] = useState({
    score: baseScore,
    complexityRating: 'High Production Depth',
    presentationScore: Math.min(95, baseScore + 3),
    coveredSkills: freelancerProfile.skills.slice(0, 6),
    missingDomains: ['AI Workflow Agent Case Study', 'Mobile Companion Demo'],
    recommendations: [
      'Include architecture diagrams or database ERDs in your top project summary.',
      'Highlight business metrics (active users, latency cut, uptime SLA) on each card.',
      'Ensure every case study pairs both live URL preview and source repository link.',
    ],
  });

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    const nextScore = Math.min(98, baseScore + 4);
    setAnalysis((prev) => ({ ...prev, score: nextScore }));
    logAiRun({
      toolName: 'AI Portfolio Analyzer',
      route: '/freelancer/ai/portfolio-analyzer',
      inputSummary: `${count} portfolio projects · Target: ${focusDomain}`,
      score: nextScore,
      outputSummary: `Evaluated complexity (${analysis.complexityRating}) and surfaced ${analysis.missingDomains.length} high-value missing case studies.`,
    });
    toast.success('Portfolio Audit Complete', `Score: ${nextScore}/100 logged to AI History.`);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Portfolio Analyzer"
          badge="Page 53 · Case Study Audit"
          description="Score project quality, engineering complexity, presentation clarity, skill coverage, and missing portfolio artifacts."
          score={analysis.score}
          scoreLabel="Portfolio Score"
          onDownloadReport={() => {
            downloadTextReport('ai-portfolio-audit.txt', 'SkillBridge AI Portfolio Audit', [
              `Target Specialization: ${focusDomain}`,
              `Overall Score: ${analysis.score}/100`,
              `Technical Complexity: ${analysis.complexityRating}`,
              `Missing Project Types: ${analysis.missingDomains.join(', ')}`,
              '',
              'Recommendations:',
              ...analysis.recommendations.map((r) => `- ${r}`),
            ]);
            toast.success('Report Saved', 'Downloaded ai-portfolio-audit.txt');
          }}
          controls={
            <form onSubmit={handleRun} className="space-y-4">
              <Select
                label="Benchmark Domain"
                value={focusDomain}
                onChange={(e) => setFocusDomain(e.target.value)}
                options={[
                  { label: 'Full Stack Architecture', value: 'Full Stack Architecture' },
                  { label: 'AI & LLM Integration', value: 'AI & LLM Integration' },
                  { label: 'Cloud & Distributed Systems', value: 'Cloud & Distributed Systems' },
                  { label: 'UI/UX Engineering', value: 'UI/UX Engineering' },
                ]}
              />
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FolderGit2 className="w-4 h-4 text-brand-500" /> Indexed Case Studies: {count}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {freelancerProfile.portfolio.map((p) => p.title).join(', ') || 'No case studies added yet'}
                </p>
              </div>
              <Button type="submit" variant="primary" className="w-full">
                <Sparkles className="w-4 h-4" /> Analyze Portfolio Projects
              </Button>
            </form>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant="success" size="sm">Technical Complexity: {analysis.complexityRating}</Badge>
                <Badge variant="primary" size="sm">Presentation: {analysis.presentationScore}%</Badge>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">Covered Technical Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.coveredSkills.map((s) => (
                    <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">High-Demand Missing Projects</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingDomains.map((m) => (
                    <Badge key={m} variant="warning" size="sm">+ {m}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2 pt-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Presentation Recommendations</p>
                {analysis.recommendations.map((rec) => (
                  <p key={rec} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </p>
                ))}
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
