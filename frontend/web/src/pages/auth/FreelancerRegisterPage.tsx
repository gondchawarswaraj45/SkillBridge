import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, Briefcase, Lock, Mail, Plus, User } from 'lucide-react';
import { AuthLayoutShell } from '@/pages/auth/AuthLayoutShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { zodFormResolver } from '@/utils/zodResolver';
import {
  freelancerRegistrationSchema,
  type AvailabilityStatus,
  type FreelancerRegistrationFormData,
} from '@skillbridge/shared';

interface PrefillState {
  prefill?: { fullName?: string; email?: string; password?: string };
}

const SUGGESTED_SKILLS = ['React', 'TypeScript', 'Java', 'Spring Boot', 'Python', 'Figma', 'React Native', 'Docker'];

export const FreelancerRegisterPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { register: registerAccount } = useApp();
  const { setSessionUserState } = useAuth();
  const toast = useToast();

  const prefill = (location.state as PrefillState | null)?.prefill;

  const [selectedSkills, setSelectedSkills] = useState<string[]>(['React', 'TypeScript']);
  const [customSkill, setCustomSkill] = useState('');
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FreelancerRegistrationFormData>({
    resolver: zodFormResolver(freelancerRegistrationSchema),
    defaultValues: {
      fullName: prefill?.fullName || '',
      email: prefill?.email || '',
      password: prefill?.password || '',
      professionalTitle: '',
      experienceYears: '5',
      availability: 'AVAILABLE',
    },
  });

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!selectedSkills.includes(clean)) {
      setSelectedSkills((prev) => [...prev, clean]);
    }
    setCustomSkill('');
  };

  const onSubmit = async (data: FreelancerRegistrationFormData) => {
    setFormError('');
    if (selectedSkills.length === 0) {
      setFormError('Select at least one primary skill.');
      return;
    }

    setIsLoading(true);
    try {
      const metadata = {
        professionalTitle: data.professionalTitle.trim(),
        skills: selectedSkills,
        experienceYears: Number(data.experienceYears),
        availability: data.availability as AvailabilityStatus,
      };
      const apiRes = await authService.register(
        {
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          role: 'FREELANCER',
          metadata,
        },
        () => {
          const res = registerAccount(
            data.fullName,
            data.email,
            data.password,
            'FREELANCER',
            metadata
          );
          if (!res.success) {
            throw new Error(res.message || 'Unable to create Freelancer account.');
          }
          return {
            accessToken: 'demo-jwt-freelancer',
            user: {
              id: res.userId || `fl-${Date.now()}`,
              firstName: data.fullName.trim().split(/\s+/)[0] || 'Freelancer',
              lastName: data.fullName.trim().split(/\s+/).slice(1).join(' ') || 'Member',
              fullName: data.fullName.trim(),
              email: data.email.trim().toLowerCase(),
              role: 'FREELANCER',
              accountStatus: 'ACTIVE',
              emailVerified: false,
              onboardingCompleted: false,
            },
          };
        }
      );

      if (apiRes.source === 'LIVE_API') {
        const u = apiRes.data.user;
        setSessionUserState(
          {
            id: String(u.id),
            firstName: u.firstName,
            lastName: u.lastName,
            fullName: u.fullName,
            email: u.email,
            role: 'FREELANCER',
            accountStatus: u.accountStatus,
            emailVerified: u.emailVerified,
            identityVerified: u.identityVerified ?? false,
            twoFactorEnabled: false,
            onboardingCompleted: false,
          },
          true,
          apiRes.data.accessToken
        );
        toast.success('Account Created!', `Verification OTP dispatched to ${u.email}.`);
      }

      navigate('/verify-email');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create Freelancer account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayoutShell
      badgeText="Freelancer Identity Setup"
      headline="Showcase Verified Engineering Work & Win AI-Matched Projects"
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <Badge variant="primary" size="sm">Freelancer Registration</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create Freelancer Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Configure your core title, primary tech skills, and availability.
          </p>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              placeholder="e.g. Swaraj Gondchawar"
              error={errors.fullName?.message}
              leftIcon={<User className="w-4 h-4" />}
              {...register('fullName')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              leftIcon={<Mail className="w-4 h-4" />}
              {...register('email')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Password (8+ chars, A-Z, 0-9)"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              {...register('password')}
            />
            <Input
              label="Professional Title"
              placeholder="Senior Full Stack Engineer"
              error={errors.professionalTitle?.message}
              leftIcon={<Briefcase className="w-4 h-4" />}
              {...register('professionalTitle')}
            />
          </div>

          {/* Primary Skills Multi-Select */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Primary Skills ({selectedSkills.length} selected)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...SUGGESTED_SKILLS, ...selectedSkills])).map((skill) => {
                const selected = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                      selected
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add custom skill (e.g. Kubernetes)"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkill();
                  }
                }}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
              <Button type="button" variant="outline" size="sm" onClick={addCustomSkill}>
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Experience Level"
              options={[
                { label: 'Junior (1-2 years)', value: '2' },
                { label: 'Mid-Level (3-5 years)', value: '4' },
                { label: 'Senior (5-8 years)', value: '5' },
                { label: 'Principal (8+ years)', value: '9' },
              ]}
              {...register('experienceYears')}
            />
            <Select
              label="Employment / Availability Type"
              options={[
                { label: 'Full-Time Independent (Available)', value: 'AVAILABLE' },
                { label: 'Part-Time / Contract (Limited)', value: 'BUSY' },
                { label: 'Milestone Advisory Only', value: 'NOT_LOOKING' },
              ]}
              {...register('availability')}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full py-3" isLoading={isLoading}>
            Create Freelancer Account
          </Button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <Link to="/register/client" className="font-bold text-accent-600 dark:text-accent-400 hover:underline">
            Switch to Client Registration
          </Link>
          <Link to="/login" className="font-bold hover:underline">
            Already have an account? Login
          </Link>
        </div>
      </div>
    </AuthLayoutShell>
  );
};
