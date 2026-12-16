import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, DollarSign, FileText, RefreshCw, Sparkles, Users, Wand2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService, type AiBudgetEstimateResult } from '@/services/ai.service';
import { loadProjectWizardDraft, saveProjectWizardDraft } from '@/pages/client/projectDraftStore';

const CLIENT_AI_MODULES = [
  {
    title: 'AI Project Description Generator',
    route: '/client/ai/project-generator',
    badge: 'Page 79 · Scoping Engine',
    desc: 'Convert rough business goals into structured specifications, deliverables, and required stack tags.',
    icon: <FileText className="w-5 h-5 text-brand-500" />,
  },
  {
    title: 'AI Budget Estimator',
    route: '/client/ai/budget-estimator',
    badge: 'Page 80 · Cost Forecaster',
    desc: 'Forecast minimum, maximum, and recommended budgets alongside milestone allocation breakdowns.',
    icon: <DollarSign className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: 'AI Timeline Estimator',
    route: '/client/ai/timeline-estimator',
    badge: 'Page 81 · Sprint Planner',
    desc: 'Generate development phase splits, sprint durations, and target milestone deadlines.',
    icon: <Clock className="w-5 h-5 text-amber-500" />,
  },
  {
    title: 'AI Talent Matching',
    route: '/client/ai/talent-matching',
    badge: 'Page 86 · Candidate Matcher',
    desc: 'Rank vetted freelancers by multi-dimensional stack compatibility, experience, and rating.',
    icon: <Users className="w-5 h-5 text-accent-500" />,
  },
];

export const ClientAiHubPage: React.FC = () => (
  <DashboardLayout role="client">
    <div className="space-y-6">
      <div className="space-y-1.5">
        <BackButton />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-accent-500" /> AI Project Assistant Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Scope briefs clearly, estimate fair milestone budgets &amp; schedules, and rank top matched freelancers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CLIENT_AI_MODULES.map((mod) => (
          <Card key={mod.route} hoverEffect className="p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {mod.icon}
                </div>
                <Badge variant="primary" size="sm">{mod.badge}</Badge>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{mod.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{mod.desc}</p>
            </div>
            <Link to={mod.route}>
              <Button variant="primary" size="sm" className="w-full">
                Launch Tool <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  </DashboardLayout>
);

export const ClientAiProjectGeneratorPage: React.FC = () => {
  const { categoriesList, logAiRun } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('Enterprise Multi-Tenant Analytics Portal');
  const [category, setCategory] = useState('Web Development');
  const [requirements, setRequirements] = useState('Role-based authentication, interactive charts, and CSV export.');
  const [skillsText, setSkillsText] = useState('React, TypeScript, Spring Boot, MySQL, Docker');
  const [expectedOutcome, setExpectedOutcome] = useState('Production SaaS release with CI tests & docs.');

  const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
  const [generatedScope, setGeneratedScope] = useState(
    `Structured Scope for "${title}":\n• Category: ${category}\n• Primary Stack: ${skills.join(', ')}\n• Deliverable Model: Milestone escrow verification with weekly staging releases.`
  );
  const [improvedCount, setImprovedCount] = useState(0);

  const runGenerate = async (mode: 'Generate' | 'Regenerate' | 'Improve') => {
    try {
      const { data: base, source } = await aiService.generateProjectScope(title, category, skills);
      const full =
        mode === 'Improve'
          ? `${base}\n\nAdditional Quality Controls:\n• ${requirements}\n• Verified Outcomes: ${expectedOutcome}\n• Acceptance Sign-off via SkillBridge Escrow Milestones.`
          : `${base}\n\nSpecific Client Inputs:\n• Requirements: ${requirements}\n• Outcomes: ${expectedOutcome}`;
      setGeneratedScope(full);
      if (mode === 'Improve') setImprovedCount((c) => c + 1);
      logAiRun({
        toolName: `Client AI Project Generator (${mode})`,
        route: '/client/ai/project-generator',
        inputSummary: `${title} (${category})`,
        score: 94,
        outputSummary: `[${source}] ${mode} structured scope & ${skills.length} skill tags.`,
      });
      toast.success(`Description ${mode}d`, 'Structured specification updated.');
    } catch (err) {
      toast.error('AI Scope Failed', err instanceof Error ? err.message : 'Retry shortly.');
    }
  };

  const handleUseInWizard = () => {
    const current = loadProjectWizardDraft();
    saveProjectWizardDraft({
      ...current,
      title: title.trim(),
      category,
      overview: generatedScope,
      detailedRequirements: requirements,
      expectedOutcomes: expectedOutcome,
      primarySkills: skills.slice(0, 4),
      secondarySkills: skills.slice(4),
    });
    toast.success('Copied to Project Wizard', 'Opening Step 1–7 Project Posting Wizard with generated scope.');
    navigate('/client/projects/new');
  };

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Project Description Generator"
          badge="Page 79 · Client Scoping Engine"
          description="Turn rough ideas into crisp scope, deliverables, requirements, and verified skill tags."
          score={Math.min(98, 92 + improvedCount * 2)}
          scoreLabel="Scope Clarity"
          controls={
            <div className="space-y-4">
              <Input label="Project Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoriesList.map((c) => ({ label: c.name, value: c.name }))}
              />
              <Input
                label="Required Skills (comma separated)"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Requirements</label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <Input
                label="Expected Outcome"
                value={expectedOutcome}
                onChange={(e) => setExpectedOutcome(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="primary" onClick={() => runGenerate('Generate')}>
                  <Sparkles className="w-3.5 h-3.5" /> Generate
                </Button>
                <Button size="sm" variant="outline" onClick={() => runGenerate('Regenerate')}>
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </Button>
                <Button size="sm" variant="outline" onClick={() => runGenerate('Improve')}>
                  <Wand2 className="w-3.5 h-3.5" /> Improve
                </Button>
                <Button size="sm" variant="secondary" onClick={handleUseInWizard}>
                  Use Description →
                </Button>
              </div>
            </div>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                <p className="text-xs font-extrabold uppercase text-slate-500">Optimized Listing Title</p>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{title}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <Badge key={s} variant="primary" size="sm">{s}</Badge>
                ))}
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 whitespace-pre-line text-slate-700 dark:text-slate-200 leading-relaxed">
                {generatedScope}
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};

export const ClientAiBudgetEstimatorPage: React.FC = () => {
  const { categoriesList, logAiRun } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const [category, setCategory] = useState('Web Development');
  const [description, setDescription] = useState('Customer dashboard, REST API integrations, auth & admin console.');
  const [techs, setTechs] = useState('React, TypeScript, Spring Boot, MySQL');
  const [complexity, setComplexity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [duration, setDuration] = useState('1-3 months');

  const featureCount = Math.max(2, techs.split(',').length + (description.length > 60 ? 2 : 0));
  const [estimate, setEstimate] = useState<AiBudgetEstimateResult>({
    minBudget: 2400,
    maxBudget: 4800,
    recommendedBudget: 3600,
    estimatedDuration: '5 - 7 weeks',
    breakdown: [
      { phase: 'Architecture & Discovery', percentage: 20, amount: 720 },
      { phase: 'Core Engineering', percentage: 50, amount: 1800 },
      { phase: 'QA & Production Rollout', percentage: 30, amount: 1080 },
    ],
  });

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: res, source } = await aiService.estimateBudgetAndTimeline(
        category,
        complexity,
        featureCount
      );
      setEstimate(res);
      logAiRun({
        toolName: 'Client AI Budget Estimator',
        route: '/client/ai/budget-estimator',
        inputSummary: `${category} · ${complexity} · ${duration}`,
        score: 91,
        outputSummary: `[${source}] Recommended $${res.recommendedBudget.toLocaleString()} ($${res.minBudget.toLocaleString()} – $${res.maxBudget.toLocaleString()}).`,
      });
      toast.success('Budget Estimated', `Recommended budget: $${res.recommendedBudget.toLocaleString()}.`);
    } catch (err) {
      toast.error('Estimate Failed', err instanceof Error ? err.message : 'Retry shortly.');
    }
  };

  const handleApplyBudget = () => {
    const current = loadProjectWizardDraft();
    saveProjectWizardDraft({
      ...current,
      category,
      budgetMin: estimate.minBudget,
      budgetMax: estimate.maxBudget,
      estimatedDuration: duration,
    });
    toast.success('Budget Applied to Wizard', 'Opening Post Project Wizard.');
    navigate('/client/projects/new');
  };

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Budget Estimator"
          badge="Page 80 · Escrow Forecaster"
          description="Calculate fair minimum, maximum, and recommended project budgets with phased cost breakdown."
          score={91}
          scoreLabel="Estimate Confidence"
          controls={
            <form onSubmit={handleCalculate} className="space-y-4">
              <Select
                label="Project Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoriesList.map((c) => ({ label: c.name, value: c.name }))}
              />
              <Input
                label="Required Technologies"
                value={techs}
                onChange={(e) => setTechs(e.target.value)}
              />
              <Select
                label="Complexity Tier"
                value={complexity}
                onChange={(e) => setComplexity(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
                options={[
                  { label: 'Low (MVP / Prototype)', value: 'LOW' },
                  { label: 'Medium (Full Product)', value: 'MEDIUM' },
                  { label: 'High (Enterprise / Distributed)', value: 'HIGH' },
                ]}
              />
              <Input
                label="Target Duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Scope Notes</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" size="sm">Estimate Budget</Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleApplyBudget}>
                  Apply to Wizard →
                </Button>
              </div>
            </form>
          }
          outputSlot={
            <div className="space-y-5 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-xs text-slate-400">Minimum</span>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                    ${estimate.minBudget.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">Recommended</span>
                  <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    ${estimate.recommendedBudget.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-xs text-slate-400">Maximum</span>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                    ${estimate.maxBudget.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">Suggested Milestone Cost Breakdown</p>
                {estimate.breakdown.map((row) => (
                  <div
                    key={row.phase}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-white">
                      {row.phase} ({row.percentage}%)
                    </span>
                    <span className="font-extrabold text-brand-600 dark:text-brand-400">
                      ${row.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};

export const ClientAiTimelineEstimatorPage: React.FC = () => {
  const { logAiRun } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const [scope, setScope] = useState('Web App + Role Auth + Escrow Ledger + Analytics');
  const [requirements, setRequirements] = useState('Light/Dark parity, automated QA, and responsive UI.');
  const [complexity, setComplexity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [featuresCount, setFeaturesCount] = useState('6');

  const [result, setResult] = useState<AiBudgetEstimateResult>({
    minBudget: 2800,
    maxBudget: 5400,
    recommendedBudget: 4100,
    estimatedDuration: '6 - 8 weeks',
    breakdown: [
      { phase: 'System Design & Schemas', percentage: 20, amount: 820 },
      { phase: 'Backend & Frontend Sprints', percentage: 50, amount: 2050 },
      { phase: 'Integration Testing & Launch', percentage: 30, amount: 1230 },
    ],
  });

  const handleEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: res, source } = await aiService.estimateBudgetAndTimeline(
        'Web Development',
        complexity,
        Number(featuresCount) || 4
      );
      setResult(res);
      logAiRun({
        toolName: 'Client AI Timeline Estimator',
        route: '/client/ai/timeline-estimator',
        inputSummary: `${featuresCount} modules · ${complexity} complexity`,
        score: 90,
        outputSummary: `[${source}] Estimated delivery duration: ${res.estimatedDuration} across ${res.breakdown.length} phases.`,
      });
      toast.success('Timeline Forecast Ready', `Estimated Duration: ${res.estimatedDuration}.`);
    } catch (err) {
      toast.error('Timeline AI Failed', err instanceof Error ? err.message : 'Retry shortly.');
    }
  };

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <BackButton />
        <AiAssistantPanel
          title="AI Timeline Estimator"
          badge="Page 81 · Delivery Planner"
          description="Plan development phases, suggested milestones, and buffer deadlines from scope size."
          score={90}
          scoreLabel="Schedule Realism"
          controls={
            <form onSubmit={handleEstimate} className="space-y-4">
              <Input label="Project Scope" value={scope} onChange={(e) => setScope(e.target.value)} required />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Requirements</label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Complexity"
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
                  options={[
                    { label: 'Low', value: 'LOW' },
                    { label: 'Medium', value: 'MEDIUM' },
                    { label: 'High', value: 'HIGH' },
                  ]}
                />
                <Input
                  label="Number of Features"
                  type="number"
                  min={1}
                  max={25}
                  value={featuresCount}
                  onChange={(e) => setFeaturesCount(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" size="sm">Estimate Timeline</Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const current = loadProjectWizardDraft();
                    saveProjectWizardDraft({ ...current, estimatedDuration: result.estimatedDuration });
                    navigate('/client/projects/new');
                  }}
                >
                  Apply to Wizard →
                </Button>
              </div>
            </form>
          }
          outputSlot={
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 flex items-center justify-between">
                <span className="font-bold text-slate-800 dark:text-slate-200">Estimated Total Duration</span>
                <span className="text-lg font-extrabold text-brand-600 dark:text-brand-400">
                  {result.estimatedDuration}
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-500">
                  Suggested Development Phases &amp; Checkpoints
                </p>
                {result.breakdown.map((phase, idx) => (
                  <div
                    key={phase.phase}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Phase {idx + 1}: {phase.phase}
                    </span>
                    <Badge variant="neutral" size="sm">Week {idx + 1} Target</Badge>
                  </div>
                ))}
              </div>
            </div>
          }
        />
      </div>
    </DashboardLayout>
  );
};
