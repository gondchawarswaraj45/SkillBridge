import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Globe, MapPin, Upload } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export const ClientCompanyStep: React.FC = () => {
  const { clientDraft, updateClientDraft } = useOnboardingDrafts();
  const navigate = useNavigate();

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updateClientDraft({ companyLogoName: file.name });
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/client/onboarding/preferences');
  };

  return (
    <OnboardingShell
      role="CLIENT"
      currentStep={3}
      title="Company Information"
      subtitle="Add verified company details so freelancers understand your organization and engineering standards."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Company Name"
            value={clientDraft.companyName}
            onChange={(e) => updateClientDraft({ companyName: e.target.value })}
            required
            leftIcon={<Building2 className="w-4 h-4" />}
          />
          <Input
            label="Company Website"
            type="url"
            placeholder="https://company.com"
            value={clientDraft.website}
            onChange={(e) => updateClientDraft({ website: e.target.value })}
            leftIcon={<Globe className="w-4 h-4" />}
          />
          <Select
            label="Industry"
            value={clientDraft.industry}
            onChange={(e) => updateClientDraft({ industry: e.target.value })}
            options={[
              { label: 'Software & FinTech', value: 'Software & FinTech' },
              { label: 'AI & Data Analytics', value: 'AI & Data Analytics' },
              { label: 'E-Commerce & SaaS', value: 'E-Commerce & SaaS' },
              { label: 'Healthcare & Life Sciences', value: 'Healthcare & Life Sciences' },
              { label: 'Education & EdTech', value: 'Education & EdTech' },
            ]}
          />
          <Select
            label="Company Size"
            value={clientDraft.companySize}
            onChange={(e) => updateClientDraft({ companySize: e.target.value })}
            options={[
              { label: '1-10 Employees', value: '1-10 Employees' },
              { label: '11-50 Employees', value: '11-50 Employees' },
              { label: '51-200 Employees', value: '51-200 Employees' },
              { label: '201+ Enterprise', value: '201+ Enterprise' },
            ]}
          />
          <Input
            label="Business Location"
            value={clientDraft.businessLocation}
            onChange={(e) => updateClientDraft({ businessLocation: e.target.value })}
            required
            leftIcon={<MapPin className="w-4 h-4" />}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company Logo Asset
            </label>
            <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer hover:border-brand-500">
              <span className="truncate text-slate-700 dark:text-slate-200">
                {clientDraft.companyLogoName || 'Choose company logo...'}
              </span>
              <Upload className="w-4 h-4 text-brand-500 shrink-0 ml-2" />
              <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Company Description
          </label>
          <textarea
            rows={4}
            placeholder="Describe your product roadmap, team culture, and core domain..."
            value={clientDraft.companyDescription}
            onChange={(e) => updateClientDraft({ companyDescription: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/client/onboarding/personal')}>
            Back
          </Button>
          <Button type="submit" variant="secondary" size="lg">
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
