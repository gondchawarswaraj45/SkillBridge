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
import { downloadTextReport } from '@/pages/freelancer/ai/downloadAiReport';

export const AiProfileOptimizerPage: React.FC = () => {
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [suggestedTitle, setSuggestedTitle] = useState(
    `${freelancerProfile.professionalTitle} | FinTech & AI Systems Architect`
  );
  const [suggestedBio, setSuggestedBio] = useState(
    `Results-driven ${freelancerProfile.professionalTitle} with ${freelancerProfile.experienceYears}+ years designing resilient cloud web platforms using ${freelancerProfile.skills.slice(0, 4).join(', ')}. Specialized in milestone-driven delivery, RBAC security, and high-throughput APIs.`
  );
  const [score, setScore] = useState(93);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const nextScore = Math.min(98, 86 + freelancerProfile.portfolio.length * 4);
    setScore(nextScore);
    logAiRun({
      toolName: 'AI Profile Optimizer',
      route: '/freelancer/ai/profile-optimizer',
      inputSummary: freelancerProfile.professionalTitle,
      score: nextScore,
      outputSummary: 'Generated search-optimized headline, impactful bio, and portfolio framing suggestions.',
    });
    toast.success('Profile Audit Complete', `Visibility score: ${nextScore}/100 logged.`);
  };

  const handleApplyToProfile = () => {
    updateFreelancerProfile({
      professionalTitle: suggestedTitle.trim(),
      description: suggestedBio.trim(),
    });
    toast.success('Optimizations Applied', 'Updated your live freelancer headline and bio.');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Profile Optimizer"
          badge="Page 58 · Conversion Optimizer"
          description="Refine your headline, bio clarity, skill density, and portfolio visibility—and apply updates directly to your live profile."
          score={score}
          scoreLabel="Discovery Score"
          onDownloadReport={() => {
            downloadTextReport('ai-profile-optimization.txt', 'SkillBridge Profile Optimizer Report', [
              `Suggested Headline: ${suggestedTitle}`,
              '',
              `Suggested Bio: ${suggestedBio}`,
            ]);
            toast.success('Report Saved', 'Downloaded ai-profile-optimization.txt');
          }}
          controls={
            <form onSubmit={handleAnalyze} className="space-y-4">
              <Input
                label="Suggested Optimized Headline"
                value={suggestedTitle}
                onChange={(e) => setSuggestedTitle(e.target.value)}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Optimized Professional Bio Draft
                </label>
                <textarea
                  rows={5}
                  value={suggestedBio}
                  onChange={(e) => setSuggestedBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" size="sm">
                  <Sparkles className="w-3.5 h-3.5" /> Re-Analyze Profile
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleApplyToProfile}>
                  <Wand2 className="w-3.5 h-3.5" /> Apply to Live Profile
                </Button>
              </div>
            </form>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant="success" size="sm">Headline Clarity: Strong</Badge>
                <Badge variant="primary" size="sm">Portfolio Items: {freelancerProfile.portfolio.length}</Badge>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Recommended Improvements</p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Headline combines primary framework + architectural domain authority.</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Keep at least 2 published portfolio projects with GitHub/Demo links verified.</span>
                </p>
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
