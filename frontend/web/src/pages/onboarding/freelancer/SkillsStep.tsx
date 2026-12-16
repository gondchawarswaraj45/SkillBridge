import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { usePlatform } from '@/context/PlatformContext';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

const SKILL_BANK = [
  'React',
  'TypeScript',
  'Java',
  'Spring Boot',
  'Python',
  'Node.js',
  'MySQL',
  'PostgreSQL',
  'Docker',
  'Kubernetes',
  'AWS',
  'Tailwind CSS',
  'React Native',
  'Figma',
  'TensorFlow',
  'REST API',
  'GraphQL',
];

export const SkillsStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const { skillsList } = usePlatform();
  const navigate = useNavigate();

  const [skillQuery, setSkillQuery] = useState('');
  const [customSkill, setCustomSkill] = useState('');

  const allSuggestions = Array.from(
    new Set([
      ...SKILL_BANK,
      ...skillsList.map((s) => s.name),
      ...freelancerDraft.primarySkills,
      ...freelancerDraft.secondarySkills,
      ...freelancerDraft.technicalSkills,
    ])
  ).filter((s) => s.toLowerCase().includes(skillQuery.trim().toLowerCase()));

  const toggleBucketSkill = (
    bucket: 'primarySkills' | 'secondarySkills' | 'technicalSkills',
    skill: string
  ) => {
    const existing = freelancerDraft[bucket];
    const next = existing.includes(skill)
      ? existing.filter((s) => s !== skill)
      : [...existing, skill];
    updateFreelancerDraft({ [bucket]: next });
  };

  const handleAddCustom = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!freelancerDraft.primarySkills.includes(clean)) {
      updateFreelancerDraft({
        primarySkills: [...freelancerDraft.primarySkills, clean],
        technicalSkills: Array.from(new Set([...freelancerDraft.technicalSkills, clean])),
      });
    }
    setCustomSkill('');
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/freelancer/onboarding/experience');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={3}
      title="Professional Skills"
      subtitle="Select your primary specialties, supporting tools, technical stack, proficiency, and experience."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Skill Proficiency Level"
            value={freelancerDraft.skillProficiency}
            onChange={(e) =>
              updateFreelancerDraft({
                skillProficiency: e.target.value as 'Intermediate' | 'Advanced' | 'Expert',
              })
            }
            options={[
              { label: 'Intermediate', value: 'Intermediate' },
              { label: 'Advanced', value: 'Advanced' },
              { label: 'Expert / Principal', value: 'Expert' },
            ]}
          />
          <Input
            label="Years of Experience"
            type="number"
            min={0}
            max={40}
            value={freelancerDraft.experienceYears}
            onChange={(e) => updateFreelancerDraft({ experienceYears: Number(e.target.value) })}
            required
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search skills from platform catalog..."
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add custom skill..."
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddCustom}>
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </div>
        </div>

        {(
          [
            { key: 'primarySkills', title: 'Primary Core Skills', color: 'bg-brand-500 border-brand-500 text-white' },
            { key: 'secondarySkills', title: 'Secondary Skills', color: 'bg-accent-500 border-accent-500 text-white' },
            { key: 'technicalSkills', title: 'Technical Stack & Tools', color: 'bg-emerald-600 border-emerald-600 text-white' },
          ] as const
        ).map((group) => (
          <div key={group.key} className="space-y-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              {group.title} ({freelancerDraft[group.key].length} selected)
            </h2>
            <div className="flex flex-wrap gap-2">
              {allSuggestions.map((skill) => {
                const selected = freelancerDraft[group.key].includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleBucketSkill(group.key, skill)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                      selected
                        ? group.color
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/personal')}>
            Back to Personal Info
          </Button>
          <Button type="submit" size="lg">
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
