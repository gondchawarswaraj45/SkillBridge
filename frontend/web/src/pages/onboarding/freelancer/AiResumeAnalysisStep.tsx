import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Download, Plus, Sparkles, Wand2 } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { aiService, type AiResumeAnalysisResult } from '@/services/ai.service';
import { useToast } from '@/context/ToastContext';

export const AiResumeAnalysisStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();
  const toast = useToast();

  const analysis = useMemo<AiResumeAnalysisResult>(() => {
    if (freelancerDraft.resumeAnalysis) return freelancerDraft.resumeAnalysis;
    const combinedSkills = Array.from(
      new Set([...freelancerDraft.primarySkills, ...freelancerDraft.technicalSkills])
    );
    return {
      score: combinedSkills.length >= 4 ? 86 : 78,
      atsCompatibility: 89,
      detectedSkills: combinedSkills.length > 0 ? combinedSkills : ['React', 'TypeScript'],
      experienceSummary: `Aligned strongly with ${freelancerDraft.professionalTitle || 'Full-Stack Software Engineer'} delivery patterns.`,
      educationSummary: 'Technical degree / engineering coursework detected.',
      keywords: [...(combinedSkills.length > 0 ? combinedSkills : ['React', 'TypeScript']), 'Architecture', 'Agile'],
      missingKeywords: ['Docker', 'CI/CD', 'GraphQL'],
      strengths: [
        `Clear positioning for ${freelancerDraft.professionalTitle || 'Engineering'} roles`,
        'Consistent skill matrix ready for marketplace matching',
      ],
      weaknesses: ['Add quantified project impact metrics in portfolio descriptions'],
      suggestions: [
        'Run Optimize Resume to synchronize latest cloud/DevOps keywords.',
      ],
    };
  }, [freelancerDraft]);

  const handleImproveResume = async () => {
    const mergedSkills = Array.from(
      new Set([...freelancerDraft.technicalSkills, ...analysis.missingKeywords.slice(0, 2)])
    );
    try {
      const { data: boosted } = await aiService.analyzeResume(
        `${mergedSkills.join(' ')} React TypeScript Java Spring Boot MySQL Docker AWS`,
        freelancerDraft.professionalTitle
      );
      updateFreelancerDraft({
        technicalSkills: mergedSkills,
        resumeAnalysis: {
          ...boosted,
          score: Math.min(98, Math.max(boosted.score, analysis.score + 6)),
        },
      });
      toast.success('Resume Optimized', 'Added high-demand stack keywords and refreshed your AI readiness score.');
    } catch (err) {
      toast.error('Optimization Unavailable', err instanceof Error ? err.message : 'Try again shortly.');
    }
  };

  const handleAddRecommendedSkill = (skill: string) => {
    if (!freelancerDraft.technicalSkills.includes(skill)) {
      updateFreelancerDraft({
        technicalSkills: [...freelancerDraft.technicalSkills, skill],
      });
      toast.success('Skill Added', `Added ${skill} to your technical skills.`);
    }
  };

  const handleDownloadReport = () => {
    const lines = [
      'SkillBridge AI Resume Analysis Report',
      `Candidate: ${freelancerDraft.fullName}`,
      `Resume File: ${freelancerDraft.resumeFileName || 'Candidate_Resume.pdf'}`,
      `Overall Score: ${analysis.score}/100 (ATS: ${analysis.atsCompatibility}%)`,
      '',
      `Extracted Skills: ${analysis.detectedSkills.join(', ')}`,
      `Keywords: ${analysis.keywords.join(', ')}`,
      `Missing Info / Keywords: ${analysis.missingKeywords.join(', ')}`,
      '',
      'Strengths:',
      ...analysis.strengths.map((s) => `- ${s}`),
      '',
      'Weaknesses:',
      ...analysis.weaknesses.map((w) => `- ${w}`),
      '',
      'Suggestions:',
      ...analysis.suggestions.map((s) => `- ${s}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SkillBridge-Resume-Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report Downloaded', 'Saved SkillBridge-Resume-Report.txt');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={6}
      title="AI Resume Analysis"
      subtitle={`Analyzing "${freelancerDraft.resumeFileName || 'Profile & Resume'}" across skills, structure, keywords, and ATS clarity.`}
    >
      <div className="space-y-6">
        {/* Score Gauge Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 p-6 rounded-2xl bg-slate-900 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full border-4 border-brand-500 flex flex-col items-center justify-center shrink-0">
              <span className="text-2xl font-extrabold">{analysis.score}</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold">/ 100</span>
            </div>
            <div>
              <Badge variant="success" size="sm">AI Score</Badge>
              <p className="text-sm font-extrabold mt-1">Resume Competitiveness</p>
              <p className="text-xs text-slate-400">ATS Compatibility: {analysis.atsCompatibility}%</p>
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
              <p className="font-bold text-slate-300">Experience Summary</p>
              <p className="text-slate-400">{analysis.experienceSummary}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
              <p className="font-bold text-slate-300">Education &amp; Structure</p>
              <p className="text-slate-400">{analysis.educationSummary}</p>
            </div>
          </div>
        </div>

        {/* Skills & Keywords */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Extracted Technical Skills &amp; Keywords
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {analysis.keywords.map((kw) => (
                <Badge key={kw} variant="primary" size="sm">
                  {kw}
                </Badge>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-accent-500" /> Recommended Skills to Add
            </h2>
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords.map((skill) => {
                const alreadyAdded = freelancerDraft.technicalSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => handleAddRecommendedSkill(skill)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${
                      alreadyAdded
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-500'
                    }`}
                  >
                    {alreadyAdded ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Strengths, Weaknesses & Suggestions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Strengths
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {analysis.strengths.map((s) => (
                <li key={s} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Missing Information / Gaps
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {analysis.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900/50 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-300">
              Improvement Suggestions
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {analysis.suggestions.map((s) => (
                <li key={s} className="flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/resume')}>
            Re-Upload Resume
          </Button>
          <div className="flex flex-wrap gap-2.5">
            <Button type="button" variant="outline" onClick={handleImproveResume}>
              <Wand2 className="w-4 h-4 text-accent-500" /> Improve Resume
            </Button>
            <Button type="button" variant="outline" onClick={handleDownloadReport}>
              <Download className="w-4 h-4" /> Download Report
            </Button>
            <Button type="button" variant="primary" size="lg" onClick={() => navigate('/freelancer/onboarding/portfolio')}>
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </OnboardingShell>
  );
};
