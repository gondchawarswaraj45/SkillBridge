import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, Mail, MapPin, Phone, User } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const ClientPersonalStep: React.FC = () => {
  const { clientDraft, updateClientDraft } = useOnboardingDrafts();
  const navigate = useNavigate();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateClientDraft({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/client/onboarding/company');
  };

  return (
    <OnboardingShell
      role="CLIENT"
      currentStep={2}
      title="Personal & Contact Information"
      subtitle="Provide primary hiring contact details shown to shortlisted engineering talent."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          {clientDraft.avatarUrl ? (
            <img
              src={clientDraft.avatarUrl}
              alt={clientDraft.fullName}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <Avatar name={clientDraft.fullName || 'Client'} size="xl" status="online" />
          )}
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Representative Photo</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold cursor-pointer hover:border-brand-500">
              <Camera className="w-3.5 h-3.5 text-brand-500" />
              <span>Upload Avatar</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={clientDraft.fullName}
            onChange={(e) => updateClientDraft({ fullName: e.target.value })}
            required
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            label="Contact Email"
            type="email"
            value={clientDraft.contactEmail}
            onChange={(e) => updateClientDraft({ contactEmail: e.target.value })}
            required
            leftIcon={<Mail className="w-4 h-4" />}
          />
          <Input
            label="Contact Phone"
            value={clientDraft.contactPhone}
            onChange={(e) => updateClientDraft({ contactPhone: e.target.value })}
            leftIcon={<Phone className="w-4 h-4" />}
          />
          <Input
            label="Location"
            value={clientDraft.personalLocation}
            onChange={(e) => updateClientDraft({ personalLocation: e.target.value })}
            required
            leftIcon={<MapPin className="w-4 h-4" />}
          />
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/client/onboarding/welcome')}>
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
