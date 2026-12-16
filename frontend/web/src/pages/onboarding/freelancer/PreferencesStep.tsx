import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, DollarSign } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { usePlatform } from '@/context/PlatformContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { AvailabilityStatus } from '@skillbridge/shared';

export const PreferencesStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const { categoriesList } = usePlatform();
  const navigate = useNavigate();

  const toggleCategory = (name: string) => {
    const existing = freelancerDraft.preferredCategories;
    const next = existing.includes(name)
      ? existing.filter((c) => c !== name)
      : [...existing, name];
    updateFreelancerDraft({ preferredCategories: next });
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/freelancer/onboarding/preview');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={9}
      title="Pricing & Availability Preferences"
      subtitle="Configure your hourly rate, preferred contract budget, schedule capacity, and target categories."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Hourly Rate ($ USD / hr)"
            type="number"
            min={10}
            max={500}
            value={freelancerDraft.hourlyRate}
            onChange={(e) => updateFreelancerDraft({ hourlyRate: Number(e.target.value) })}
            required
            leftIcon={<DollarSign className="w-4 h-4" />}
          />

          <Select
            label="Preferred Project Budget"
            value={freelancerDraft.preferredBudget}
            onChange={(e) => updateFreelancerDraft({ preferredBudget: e.target.value })}
            options={[
              { label: '$500 – $2,000', value: '$500 – $2,000' },
              { label: '$2,000 – $5,000', value: '$2,000 – $5,000' },
              { label: '$3,000 – $8,000', value: '$3,000 – $8,000' },
              { label: '$8,000 – $25,000+', value: '$8,000 – $25,000+' },
            ]}
          />

          <Select
            label="Availability Status"
            value={freelancerDraft.availability}
            onChange={(e) =>
              updateFreelancerDraft({ availability: e.target.value as AvailabilityStatus })
            }
            options={[
              { label: 'Available Immediately', value: 'AVAILABLE' },
              { label: 'Busy / Limited Hours', value: 'BUSY' },
              { label: 'Not Looking Currently', value: 'NOT_LOOKING' },
            ]}
          />

          <Select
            label="Weekly Working Hours"
            value={freelancerDraft.workingHours}
            onChange={(e) => updateFreelancerDraft({ workingHours: e.target.value })}
            options={[
              { label: '10-20 hrs/week', value: '10-20 hrs/week' },
              { label: '20-30 hrs/week', value: '20-30 hrs/week' },
              { label: '30-40 hrs/week (Full-Time)', value: '30-40 hrs/week' },
              { label: '40+ hrs/week', value: '40+ hrs/week' },
            ]}
          />
        </div>

        <Select
          label="Work Arrangement Preference"
          value={freelancerDraft.workMode}
          onChange={(e) =>
            updateFreelancerDraft({ workMode: e.target.value as 'Remote' | 'Hybrid' | 'On-Site' })
          }
          options={[
            { label: '100% Remote Worldwide', value: 'Remote' },
            { label: 'Hybrid Collaboration', value: 'Hybrid' },
            { label: 'On-Site Contract Ready', value: 'On-Site' },
          ]}
        />

        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Preferred Project Categories ({freelancerDraft.preferredCategories.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {categoriesList.map((cat) => {
              const selected = freelancerDraft.preferredCategories.includes(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    selected
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/integrations')}>
            Back
          </Button>
          <Button type="submit" size="lg">
            Preview Profile <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
