import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Edit3, Globe, MapPin, Rocket, ShieldCheck } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const ClientPreviewStep: React.FC = () => {
  const { clientDraft } = useOnboardingDrafts();
  const { updateClientProfile } = useApp();
  const { sessionUser, setSessionUserState } = useAuth();
  const { addNotification } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const handlePublish = () => {
    updateClientProfile({
      contactName: clientDraft.fullName,
      email: clientDraft.contactEmail,
      companyName: clientDraft.companyName,
      companyDescription: clientDraft.companyDescription,
      industry: clientDraft.industry,
      website: clientDraft.website,
      companySize: clientDraft.companySize,
      location: clientDraft.businessLocation,
    });

    if (sessionUser) {
      setSessionUserState({ ...sessionUser, onboardingCompleted: true }, true);
    }

    addNotification({
      category: 'SYSTEM',
      title: 'Company Hiring Profile Live',
      description: `${clientDraft.companyName} is verified and ready to publish projects.`,
      link: '/client/profile',
    });

    toast.success('Organization Published!', 'Your Client Console is ready.');
    navigate('/client/dashboard');
  };

  return (
    <OnboardingShell
      role="CLIENT"
      currentStep={5}
      title="Client & Company Profile Preview"
      subtitle="Inspect your organization card before publishing to the SkillBridge marketplace."
    >
      <div className="space-y-6">
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {clientDraft.avatarUrl ? (
              <img
                src={clientDraft.avatarUrl}
                alt={clientDraft.fullName}
                className="w-16 h-16 rounded-2xl object-cover"
              />
            ) : (
              <Avatar name={clientDraft.companyName} size="xl" status="online" />
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {clientDraft.companyName}
                </h2>
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Payment Verified Ready
                </Badge>
              </div>
              <p className="text-xs font-bold text-accent-600 dark:text-accent-400">
                Contact: {clientDraft.fullName} · {clientDraft.industry} ({clientDraft.companySize})
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {clientDraft.businessLocation}
                </span>
                {clientDraft.website && (
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> {clientDraft.website}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Badge variant="secondary" size="md">
            <Building2 className="w-3.5 h-3.5 mr-1" /> {clientDraft.typicalBudget}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Company Overview
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {clientDraft.companyDescription || 'Building scalable cloud-native software products with vetted specialists.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Hiring Standard: <span className="font-bold text-slate-800 dark:text-slate-200">{clientDraft.hiringRequirements}</span>
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Target Skills &amp; Categories ({clientDraft.preferredExperience} Tier)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {clientDraft.preferredSkills.map((skill) => (
                <Badge key={skill} variant="secondary" size="sm">
                  {skill}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {clientDraft.projectCategories.map((cat) => (
                <Badge key={cat} variant="neutral" size="sm">
                  {cat}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => navigate('/client/onboarding/personal')}>
              <Edit3 className="w-4 h-4" /> Edit
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/client/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
          <Button type="button" variant="secondary" size="lg" onClick={handlePublish}>
            <Rocket className="w-4 h-4" /> Publish Company Profile
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
