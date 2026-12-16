import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Camera, Mail, MapPin, Phone, User } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const PersonalInfoStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateFreelancerDraft({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/freelancer/onboarding/skills');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={2}
      title="Personal Information"
      subtitle="Tell clients who you are, where you work from, and your headline expertise."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        {/* Profile Picture */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          {freelancerDraft.avatarUrl ? (
            <img
              src={freelancerDraft.avatarUrl}
              alt={freelancerDraft.fullName}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <Avatar name={freelancerDraft.fullName || 'SB'} size="xl" status="online" />
          )}
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Profile Picture</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Upload a clean headshot (JPG or PNG) to build instant client trust.
            </p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold cursor-pointer hover:border-brand-500">
              <Camera className="w-3.5 h-3.5 text-brand-500" />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={freelancerDraft.fullName}
            onChange={(e) => updateFreelancerDraft({ fullName: e.target.value })}
            required
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            label="Professional Title"
            placeholder="Senior Full Stack & AI Engineer"
            value={freelancerDraft.professionalTitle}
            onChange={(e) => updateFreelancerDraft({ professionalTitle: e.target.value })}
            required
            leftIcon={<Briefcase className="w-4 h-4" />}
          />
          <Input
            label="Location (City, Country)"
            value={freelancerDraft.location}
            onChange={(e) => updateFreelancerDraft({ location: e.target.value })}
            required
            leftIcon={<MapPin className="w-4 h-4" />}
          />
          <Input
            label="Date of Birth (Optional)"
            type="date"
            value={freelancerDraft.dob}
            onChange={(e) => updateFreelancerDraft({ dob: e.target.value })}
          />
          <Input
            label="Contact Email"
            type="email"
            value={freelancerDraft.contactEmail}
            onChange={(e) => updateFreelancerDraft({ contactEmail: e.target.value })}
            required
            leftIcon={<Mail className="w-4 h-4" />}
          />
          <Input
            label="Contact Phone"
            value={freelancerDraft.contactPhone}
            onChange={(e) => updateFreelancerDraft({ contactPhone: e.target.value })}
            leftIcon={<Phone className="w-4 h-4" />}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            About Me (Professional Bio)
          </label>
          <textarea
            rows={4}
            value={freelancerDraft.bio}
            onChange={(e) => updateFreelancerDraft({ bio: e.target.value })}
            placeholder="Describe your architectural strengths, core domains, and measurable outcomes..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            required
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg">
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
