import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { usePlatform } from '@/context/PlatformContext';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';

const CLIENT_SKILL_OPTIONS = [
  'React',
  'TypeScript',
  'Java',
  'Spring Boot',
  'Python',
  'React Native',
  'Figma',
  'Docker',
  'AWS',
  'MySQL',
];

export const ClientPreferencesStep: React.FC = () => {
  const { clientDraft, updateClientDraft } = useOnboardingDrafts();
  const { categoriesList } = usePlatform();
  const navigate = useNavigate();
  const [customSkill, setCustomSkill] = useState('');

  const toggleSkill = (skill: string) => {
    const next = clientDraft.preferredSkills.includes(skill)
      ? clientDraft.preferredSkills.filter((s) => s !== skill)
      : [...clientDraft.preferredSkills, skill];
    updateClientDraft({ preferredSkills: next });
  };

  const toggleCategory = (cat: string) => {
    const next = clientDraft.projectCategories.includes(cat)
      ? clientDraft.projectCategories.filter((c) => c !== cat)
      : [...clientDraft.projectCategories, cat];
    updateClientDraft({ projectCategories: next });
  };

  const handleAddCustom = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!clientDraft.preferredSkills.includes(clean)) {
      updateClientDraft({ preferredSkills: [...clientDraft.preferredSkills, clean] });
    }
    setCustomSkill('');
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/client/onboarding/preview');
  };

  return (
    <OnboardingShell
      role="CLIENT"
      currentStep={4}
      title="Hiring Preferences"
      subtitle="Specify target skills, project categories, budget expectations, and talent vetting standards."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Typical Project Budget"
            value={clientDraft.typicalBudget}
            onChange={(e) => updateClientDraft({ typicalBudget: e.target.value })}
            options={[
              { label: '$1,000 – $3,000', value: '$1,000 – $3,000' },
              { label: '$3,000 – $8,000', value: '$3,000 – $8,000' },
              { label: '$5,000 – $15,000', value: '$5,000 – $15,000' },
              { label: '$15,000+ Enterprise Retainer', value: '$15,000+ Enterprise Retainer' },
            ]}
          />

          <Select
            label="Preferred Freelancer Experience"
            value={clientDraft.preferredExperience}
            onChange={(e) =>
              updateClientDraft({ preferredExperience: e.target.value as 'Entry' | 'Intermediate' | 'Expert' })
            }
            options={[
              { label: 'Entry Level', value: 'Entry' },
              { label: 'Intermediate (3-5 yrs)', value: 'Intermediate' },
              { label: 'Expert / Principal (5+ yrs)', value: 'Expert' },
            ]}
          />
        </div>

        {/* Preferred Skills */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Preferred Freelancer Skills ({clientDraft.preferredSkills.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {Array.from(new Set([...CLIENT_SKILL_OPTIONS, ...clientDraft.preferredSkills])).map((skill) => {
              const selected = clientDraft.preferredSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    selected
                      ? 'bg-accent-500 text-white border-accent-500'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              placeholder="Add custom stack skill..."
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddCustom}>
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </div>
        </div>

        {/* Project Categories */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Target Project Categories ({clientDraft.projectCategories.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {categoriesList.map((cat) => {
              const selected = clientDraft.projectCategories.includes(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    selected
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Standard Hiring Requirements &amp; Compliance Notes
          </label>
          <textarea
            rows={3}
            value={clientDraft.hiringRequirements}
            onChange={(e) => updateClientDraft({ hiringRequirements: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/client/onboarding/company')}>
            Back
          </Button>
          <Button type="submit" variant="secondary" size="lg">
            Preview Company Profile <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
