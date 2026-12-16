import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, FileCheck, FileText, DollarSign, Compass, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { aiService, AiRateLimitError } from '@/services/ai.service';

const TOOL_CONFIG = {
  resume: {
    title: 'AI Resume & Portfolio Analyzer',
    badge: 'CV Intelligence',
    description: 'Paste your resume summary or technical bio to score compatibility and uncover missing high-value skills.',
    placeholder: 'e.g. 4 years Java Spring Boot, React, TypeScript, MySQL, REST APIs...',
    icon: <FileCheck className="w-6 h-6 text-accent-500" />,
    buttonLabel: 'Analyze Resume & Skills',
  },
  proposal: {
    title: 'AI Proposal & Cover Letter Coach',
    badge: 'Proposal Coach',
    description: 'Paste a project title or rough draft to synthesize a persuasive, milestone-driven client pitch.',
    placeholder: 'e.g. Senior React + Spring Boot Engineer for Fintech Escrow Dashboard...',
    icon: <FileText className="w-6 h-6 text-blue-500" />,
    buttonLabel: 'Enhance Proposal Draft',
  },
  estimator: {
    title: 'AI Budget & Timeline Estimator',
    badge: 'Cost Forecaster',
    description: 'Describe your product scope and target stack to compute realistic budget ranges and milestone splits.',
    placeholder: 'e.g. Cross-platform Expo mobile app with offline SQLite sync and Spring Boot JWT API...',
    icon: <DollarSign className="w-6 h-6 text-amber-500" />,
    buttonLabel: 'Estimate Cost & Timeline',
  },
  career: {
    title: 'AI Career Coach & Skill Gap Roadmap',
    badge: 'Career Growth',
    description: 'Enter your current tech stack and target role to receive an actionable upskilling roadmap.',
    placeholder: 'e.g. Current: React + Node.js -> Target: Staff AI Full-Stack Architect...',
    icon: <Compass className="w-6 h-6 text-purple-500" />,
    buttonLabel: 'Generate Career Roadmap',
  },
} as const;

export const AiToolPage: React.FC = () => {
  const location = useLocation();
  const key = location.pathname.includes('resume')
    ? 'resume'
    : location.pathname.includes('proposal')
    ? 'proposal'
    : location.pathname.includes('budget')
    ? 'estimator'
    : 'career';

  const config = TOOL_CONFIG[key];
  const [input, setInput] = useState('');
  const [extraTarget, setExtraTarget] = useState('Full-Stack AI Engineer');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [metaLabel, setMetaLabel] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      if (key === 'resume') {
        const res = await aiService.analyzeResume(input.trim(), extraTarget);
        setMetaLabel(`${res.source === 'LIVE_API' ? 'Live AI Gateway' : 'Offline Fallback'} · ${res.latencyMs}ms`);
        setResult(
          `✅ Resume Compatibility Score: ${res.data.score} / 100 (ATS ${res.data.atsCompatibility}%)\n🎯 Target Alignment: ${extraTarget}\n\nDetected Skills: ${res.data.detectedSkills.join(', ')}\nMissing Keywords: ${res.data.missingKeywords.join(', ')}\n\nRecommendations:\n${res.data.suggestions.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`
        );
      } else if (key === 'proposal') {
        const res = await aiService.improveProposal(extraTarget || 'Project Brief', input.trim(), ['React', 'Spring Boot', 'TypeScript']);
        setMetaLabel(`${res.source === 'LIVE_API' ? 'Live AI Gateway' : 'Offline Fallback'} · ${res.latencyMs}ms`);
        setResult(res.data);
      } else if (key === 'estimator') {
        const res = await aiService.estimateBudgetAndTimeline('Web Development', 'MEDIUM', Math.max(4, input.split(',').length + 2));
        setMetaLabel(`${res.source === 'LIVE_API' ? 'Live AI Gateway' : 'Offline Fallback'} · ${res.latencyMs}ms`);
        setResult(
          `📊 AI Cost & Delivery Forecast\nScope: ${input.trim()}\n\n• Predicted Budget Range: $${res.data.minBudget.toLocaleString()} – $${res.data.maxBudget.toLocaleString()} USD\n• Recommended Budget: $${res.data.recommendedBudget.toLocaleString()} USD\n• Recommended Delivery Window: ${res.data.estimatedDuration}\n\nSuggested Escrow Milestones:\n${res.data.breakdown.map((b, i) => `${i + 1}. ${b.phase} (${b.percentage}% · $${b.amount.toLocaleString()})`).join('\n')}`
        );
      } else {
        const res = await aiService.runCareerCoach(extraTarget, ['React', 'Spring Boot', 'TypeScript'], input.trim());
        setMetaLabel(`${res.source === 'LIVE_API' ? 'Live AI Gateway' : 'Offline Fallback'} · ${res.latencyMs}ms`);
        setResult(
          `🧭 Personalized Skill Gap & Growth Roadmap\nGoal: ${extraTarget}\n\n${res.data.adviceMarkdown}\n\nAction Checklist:\n${res.data.actionChecklist.map((c) => `• ${c}`).join('\n')}\n\nProjected Rate Uplift: +${res.data.projectedRateBoostPercent}%`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof AiRateLimitError ? err.message : 'Unable to execute AI workflow right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface-bg dark:bg-dark-bg transition-colors">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{config.icon}</div>
              <div>
                <Badge variant="secondary" size="sm">{config.badge}</Badge>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {config.title}
                </h1>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300">{config.description}</p>

          <form onSubmit={handleRun} className="space-y-4">
            {(key === 'resume' || key === 'career') && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Role
                </label>
                <input
                  type="text"
                  value={extraTarget}
                  onChange={(e) => setExtraTarget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Input Prompt / Details
              </label>
              <textarea
                rows={5}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={config.placeholder}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <Button type="submit" variant="primary" isLoading={loading} className="gap-2">
              <Sparkles className="w-4 h-4" /> {config.buttonLabel}
            </Button>
          </form>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {result && (
            <div className="p-5 rounded-2xl bg-slate-950 text-slate-100 font-mono text-xs whitespace-pre-line border border-slate-800 space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between gap-2 text-emerald-400 font-bold mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> AI Analysis Ready
                </span>
                {metaLabel && <span className="text-[11px] font-normal text-slate-400">{metaLabel}</span>}
              </div>
              {result}
            </div>
          )}
        </Card>
      </main>
      <Footer />
    </div>
  );
};
