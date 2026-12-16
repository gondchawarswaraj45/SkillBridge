import React, { useState, useMemo } from 'react';
import { CheckCircle2, Layers } from 'lucide-react';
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

const BENCHMARK_TRACKS: Record<string, string[]> = {
  'Enterprise Full-Stack': ['React', 'TypeScript', 'Java', 'Spring Boot', 'MySQL', 'Docker', 'Kubernetes', 'Redis'],
  'AI & ML Engineering': ['Python', 'TensorFlow', 'PyTorch', 'FastAPI', 'TypeScript', 'Vector DB', 'MLOps', 'Docker'],
  'Cloud & DevSecOps': ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD', 'Java', 'Linux', 'Observability'],
};

export const AiSkillGapPage: React.FC = () => {
  const { freelancerProfile } = useApp();
  const { logAiRun } = usePlatform();
  const toast = useToast();

  const [track, setTrack] = useState<string>('Enterprise Full-Stack');

  const analysis = useMemo(() => {
    const benchmark = BENCHMARK_TRACKS[track] || BENCHMARK_TRACKS['Enterprise Full-Stack'];
    const currentLower = freelancerProfile.skills.map((s) => s.toLowerCase());
    const covered = benchmark.filter((b) => currentLower.includes(b.toLowerCase()));
    const gaps = benchmark.filter((b) => !currentLower.includes(b.toLowerCase()));
    const coveragePct = Math.round((covered.length / Math.max(1, benchmark.length)) * 100);
    return { covered, gaps, coveragePct };
  }, [freelancerProfile.skills, track]);

  const handleBenchmark = (e: React.FormEvent) => {
    e.preventDefault();
    logAiRun({
      toolName: 'AI Skill Gap Analyzer',
      route: '/freelancer/ai/skill-gap',
      inputSummary: `Benchmark Track: ${track}`,
      score: analysis.coveragePct,
      outputSummary: `${analysis.coveragePct}% coverage (${analysis.covered.length} matched, ${analysis.gaps.length} skill gaps).`,
    });
    toast.success('Skill Gap Audited', `Market coverage score: ${analysis.coveragePct}% logged.`);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Skill Gap Analyzer"
          badge="Page 57 · Market Benchmark"
          description="Compare your current profile skills against industry demand, project specifications, and high-budget requirements."
          score={analysis.coveragePct}
          scoreLabel="Market Fit"
          onDownloadReport={() => {
            downloadTextReport('ai-skill-gap-report.txt', `Skill Gap Audit — ${track}`, [
              `Coverage Score: ${analysis.coveragePct}%`,
              `Matched Skills: ${analysis.covered.join(', ')}`,
              `Identified Gaps: ${analysis.gaps.join(', ') || 'None'}`,
            ]);
            toast.success('Skill Report Downloaded', 'Saved ai-skill-gap-report.txt');
          }}
          controls={
            <form onSubmit={handleBenchmark} className="space-y-4">
              <Select
                label="Industry Demand Benchmark"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                options={Object.keys(BENCHMARK_TRACKS).map((k) => ({ label: k, value: k }))}
              />
              <Button type="submit" variant="primary" className="w-full">
                <Layers className="w-4 h-4" /> Run Skill Gap Comparison
              </Button>
            </form>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Matched Industry Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.covered.map((s) => (
                    <Badge key={s} variant="success" size="sm">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">Priority Skill Gaps to Close</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.gaps.map((g) => (
                    <Badge key={g} variant="warning" size="sm">+ Learn {g}</Badge>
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
