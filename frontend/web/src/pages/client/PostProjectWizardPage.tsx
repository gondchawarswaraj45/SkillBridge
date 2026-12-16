import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Rocket,
  Save,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { FileUpload, UploadedFileItem } from '@/components/ui/FileUpload';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService } from '@/services/ai.service';
import {
  clearProjectWizardDraft,
  loadProjectWizardDraft,
  ProjectWizardDraft,
  saveProjectWizardDraft,
} from '@/pages/client/projectDraftStore';

const WIZARD_STEPS = [
  'Basic Info',
  'Description',
  'Required Skills',
  'Budget',
  'Timeline',
  'Attachments',
  'Review & Publish',
];

const SKILL_POOL = [
  'React',
  'TypeScript',
  'Java',
  'Spring Boot',
  'Python',
  'MySQL',
  'Docker',
  'Kubernetes',
  'AWS',
  'Figma',
  'React Native',
];

export const PostProjectWizardPage: React.FC = () => {
  const { postJob, updateJob, clientProfile } = useApp();
  const { categoriesList } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<ProjectWizardDraft>(() => loadProjectWizardDraft());
  const [customSkill, setCustomSkill] = useState('');

  useEffect(() => {
    saveProjectWizardDraft(draft);
  }, [draft]);

  const updateDraft = (patch: Partial<ProjectWizardDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleGenerateWithAi = async () => {
    const titleSeed = draft.title.trim() || `${draft.category} Platform Delivery`;
    const allSkills = Array.from(new Set([...draft.primarySkills, ...draft.secondarySkills]));
    try {
      const { data: scope } = await aiService.generateProjectScope(
        titleSeed,
        draft.category,
        allSkills
      );
      updateDraft({
        title: titleSeed,
        overview: scope,
        objectives:
          '1. Clean modular architecture\n2. Role-based security & automated verification\n3. Milestone escrow deliverables with QA docs',
        detailedRequirements: `Production-grade code in ${allSkills.join(', ')} with responsive desktop & mobile parity.`,
        expectedOutcomes: 'Verified staging build, source repository handover, and passing test suite.',
      });
      toast.success('AI Scope Generated', 'Filled structured overview, objectives, and expected outcomes.');
    } catch (err) {
      toast.error('AI Scope Unavailable', err instanceof Error ? err.message : 'Please try again.');
    }
  };

  const handleEstimateBudgetAi = async () => {
    try {
      const { data: est } = await aiService.estimateBudgetAndTimeline(
        draft.category,
        draft.experienceLevel === 'Expert' ? 'HIGH' : draft.experienceLevel === 'Intermediate' ? 'MEDIUM' : 'LOW',
        Math.max(4, draft.primarySkills.length + 2)
      );
      updateDraft({
        budgetMin: est.minBudget,
        budgetMax: est.maxBudget,
        estimatedDuration: est.estimatedDuration,
      });
      toast.success(
        'AI Estimate Applied',
        `Recommended band: $${est.minBudget.toLocaleString()} – $${est.maxBudget.toLocaleString()} (${est.estimatedDuration}).`
      );
    } catch (err) {
      toast.error('Budget AI Unavailable', err instanceof Error ? err.message : 'Please try again.');
    }
  };

  const toggleSkill = (bucket: 'primarySkills' | 'secondarySkills', skill: string) => {
    const existing = draft[bucket];
    const next = existing.includes(skill) ? existing.filter((s) => s !== skill) : [...existing, skill];
    updateDraft({ [bucket]: next });
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!draft.primarySkills.includes(clean)) {
      updateDraft({ primarySkills: [...draft.primarySkills, clean] });
    }
    setCustomSkill('');
  };

  const persistJobToStore = (targetStatus: 'DRAFT' | 'OPEN') => {
    if (!draft.title.trim()) {
      toast.error('Project Title Required', 'Please provide a clear title in Step 1 before saving.');
      setStep(1);
      return;
    }

    const fullDescription = [
      draft.overview,
      draft.objectives ? `\nObjectives:\n${draft.objectives}` : '',
      draft.detailedRequirements ? `\nRequirements:\n${draft.detailedRequirements}` : '',
      draft.expectedOutcomes ? `\nExpected Outcomes:\n${draft.expectedOutcomes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const payload = {
      title: draft.title.trim(),
      client: clientProfile.companyName || 'Apex Financial Labs',
      clientCountry: clientProfile.location || 'United States',
      clientSpent: '$48,000+ spent',
      clientRating: 4.95,
      budget: `$${draft.budgetMin.toLocaleString()} - $${draft.budgetMax.toLocaleString()}`,
      type: draft.projectType,
      duration: draft.estimatedDuration,
      experience: draft.experienceLevel,
      matchScore: 94,
      description: fullDescription || `Scope for ${draft.title}`,
      objectives: draft.objectives,
      requirements: draft.detailedRequirements,
      expectedOutcomes: draft.expectedOutcomes,
      startDate: draft.startDate,
      deadline: draft.deadline,
      attachments: draft.attachments.map((a) => ({ name: a.name, size: a.size })),
      skills: Array.from(new Set([...draft.primarySkills, ...draft.secondarySkills])),
      category: draft.category,
    };

    if (draft.editingJobId) {
      updateJob(draft.editingJobId, { ...payload, status: targetStatus });
    } else {
      postJob(payload, targetStatus);
    }

    clearProjectWizardDraft();
    navigate('/client/projects');
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {draft.editingJobId ? 'Edit Project Brief' : 'Post New Project (7-Step Wizard)'}
            </h1>
          </div>
          <div className="flex gap-2">
            <Link to="/client/ai/project-generator">
              <Button variant="outline" size="sm">
                <Sparkles className="w-3.5 h-3.5 text-accent-500" /> AI Generator Studio
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={() => navigate('/client/projects/preview')}>
              <Eye className="w-3.5 h-3.5" /> Preview
            </Button>
          </div>
        </div>

        {/* 7-Step Stepper */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-slate-900 dark:text-white">
              Step {step} of 7: {WIZARD_STEPS[step - 1]}
            </span>
            <span className="font-extrabold text-accent-600 dark:text-accent-400">
              {Math.round((step / 7) * 100)}%
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WIZARD_STEPS.map((label, idx) => {
              const stepNum = idx + 1;
              const active = stepNum === step;
              const done = stepNum < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(stepNum)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
                    active
                      ? 'bg-accent-600 text-white border-accent-600'
                      : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-3 h-3" /> : <span>{stepNum}.</span>}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 sm:p-8 space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 1: Basic Information</h2>
              <Input
                label="Project Title"
                placeholder="e.g. Multi-Tenant FinTech SaaS Platform with Stripe Escrow"
                value={draft.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Category"
                  value={draft.category}
                  onChange={(e) => updateDraft({ category: e.target.value })}
                  options={categoriesList.map((c) => ({ label: c.name, value: c.name }))}
                />
                <Select
                  label="Project Type"
                  value={draft.projectType}
                  onChange={(e) =>
                    updateDraft({ projectType: e.target.value as 'Fixed Price (Escrow)' | 'Hourly' })
                  }
                  options={[
                    { label: 'Fixed Price (Escrow Milestones)', value: 'Fixed Price (Escrow)' },
                    { label: 'Hourly Contract', value: 'Hourly' },
                  ]}
                />
              </div>
            </div>
          )}

          {/* Step 2: Project Description */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 2: Project Description</h2>
                <Button type="button" variant="secondary" size="sm" onClick={handleGenerateWithAi}>
                  <Sparkles className="w-3.5 h-3.5" /> Generate Description with AI
                </Button>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Overview</label>
                <textarea
                  rows={4}
                  value={draft.overview}
                  onChange={(e) => updateDraft({ overview: e.target.value })}
                  placeholder="High-level problem context and product goals..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Key Objectives</label>
                <textarea
                  rows={3}
                  value={draft.objectives}
                  onChange={(e) => updateDraft({ objectives: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Detailed Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={draft.detailedRequirements}
                    onChange={(e) => updateDraft({ detailedRequirements: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Expected Outcomes
                  </label>
                  <textarea
                    rows={3}
                    value={draft.expectedOutcomes}
                    onChange={(e) => updateDraft({ expectedOutcomes: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Required Skills */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 3: Required Skills &amp; Experience</h2>
              <Select
                label="Experience Level"
                value={draft.experienceLevel}
                onChange={(e) =>
                  updateDraft({ experienceLevel: e.target.value as 'Entry' | 'Intermediate' | 'Expert' })
                }
                options={[
                  { label: 'Entry Level', value: 'Entry' },
                  { label: 'Intermediate (3-5 yrs)', value: 'Intermediate' },
                  { label: 'Expert / Principal (5+ yrs)', value: 'Expert' },
                ]}
              />

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Skills ({draft.primarySkills.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...SKILL_POOL, ...draft.primarySkills])).map((sk) => {
                    const selected = draft.primarySkills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill('primarySkills', sk)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          selected
                            ? 'bg-brand-500 text-white border-brand-500'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    placeholder="Add custom primary skill..."
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addCustomSkill}>
                    <Plus className="w-3.5 h-3.5" /> Add
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Secondary / Nice-to-Have Skills ({draft.secondarySkills.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_POOL.map((sk) => {
                    const selected = draft.secondarySkills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill('secondarySkills', sk)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          selected
                            ? 'bg-accent-500 text-white border-accent-500'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Budget */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 4: Budget Planning</h2>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={handleEstimateBudgetAi}>
                    <Sparkles className="w-3.5 h-3.5" /> Auto-Estimate Budget
                  </Button>
                  <Link to="/client/ai/budget-estimator">
                    <Button type="button" variant="outline" size="sm">Open Budget Estimator</Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Payment Model"
                  value={draft.projectType}
                  onChange={(e) =>
                    updateDraft({ projectType: e.target.value as 'Fixed Price (Escrow)' | 'Hourly' })
                  }
                  options={[
                    { label: 'Fixed Price (Escrow)', value: 'Fixed Price (Escrow)' },
                    { label: 'Hourly Contract', value: 'Hourly' },
                  ]}
                />
                <Input
                  label="Minimum Budget ($ USD)"
                  type="number"
                  min={100}
                  value={draft.budgetMin}
                  onChange={(e) => updateDraft({ budgetMin: Number(e.target.value) })}
                />
                <Input
                  label="Maximum Budget ($ USD)"
                  type="number"
                  min={100}
                  value={draft.budgetMax}
                  onChange={(e) => updateDraft({ budgetMax: Number(e.target.value) })}
                />
              </div>
            </div>
          )}

          {/* Step 5: Timeline */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 5: Delivery Timeline</h2>
                <Link to="/client/ai/timeline-estimator">
                  <Button type="button" variant="outline" size="sm">
                    <Sparkles className="w-3.5 h-3.5 text-accent-500" /> AI Timeline Estimator
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Target Start Date"
                  type="date"
                  value={draft.startDate}
                  onChange={(e) => updateDraft({ startDate: e.target.value })}
                />
                <Input
                  label="Final Deadline"
                  type="date"
                  value={draft.deadline}
                  onChange={(e) => updateDraft({ deadline: e.target.value })}
                />
                <Select
                  label="Estimated Duration"
                  value={draft.estimatedDuration}
                  onChange={(e) => updateDraft({ estimatedDuration: e.target.value })}
                  options={[
                    { label: 'Less than 1 month', value: 'Less than 1 month' },
                    { label: '1-3 months', value: '1-3 months' },
                    { label: '3-6 months', value: '3-6 months' },
                  ]}
                />
              </div>
            </div>
          )}

          {/* Step 6: Attachments */}
          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 6: Supporting Attachments</h2>
              <FileUpload
                label="Upload Reference Docs, UI Mockups, or Architecture Requirements"
                files={draft.attachments as UploadedFileItem[]}
                onChange={(nextFiles) => updateDraft({ attachments: nextFiles })}
              />
            </div>
          )}

          {/* Step 7: Review & Publish */}
          {step === 7 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Step 7: Final Review &amp; Publish</h2>
                <Button type="button" variant="secondary" size="sm" onClick={handleGenerateWithAi}>
                  <Sparkles className="w-3.5 h-3.5" /> Generate Description with AI
                </Button>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {draft.title || 'Untitled Project Brief'}
                  </h3>
                  <Badge variant="primary" size="sm">{draft.category}</Badge>
                </div>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{draft.overview}</p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...draft.primarySkills, ...draft.secondarySkills])).map((s) => (
                    <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                  ))}
                </div>
                <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  Budget: ${draft.budgetMin.toLocaleString()} – ${draft.budgetMax.toLocaleString()} ({draft.projectType}) ·{' '}
                  {draft.estimatedDuration}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => persistJobToStore('DRAFT')}>
                  <Save className="w-4 h-4" /> Save as Draft
                </Button>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={() => navigate('/client/projects/preview')}>
                    <Eye className="w-4 h-4" /> Preview Project
                  </Button>
                  <Button type="button" variant="primary" size="lg" onClick={() => persistJobToStore('OPEN')}>
                    <Rocket className="w-4 h-4" /> Publish Project
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Step Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Previous Step
            </Button>

            {step < 7 && (
              <Button type="button" variant="primary" onClick={() => setStep((s) => Math.min(7, s + 1))}>
                Continue <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
