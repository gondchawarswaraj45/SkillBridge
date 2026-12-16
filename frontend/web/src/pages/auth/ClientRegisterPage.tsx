import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, Building2, Globe, Lock, Mail, User } from 'lucide-react';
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
import { clientRegistrationSchema, type ClientRegistrationFormData } from '@skillbridge/shared';

interface PrefillState {
  prefill?: { fullName?: string; email?: string; password?: string };
}

export const ClientRegisterPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { register: registerAccount } = useApp();
  const { setSessionUserState } = useAuth();
  const toast = useToast();

  const prefill = (location.state as PrefillState | null)?.prefill;
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientRegistrationFormData>({
    resolver: zodFormResolver(clientRegistrationSchema),
    defaultValues: {
      fullName: prefill?.fullName || '',
      email: prefill?.email || '',
      password: prefill?.password || '',
      companyName: '',
      website: '',
      industry: 'Software & FinTech',
      companySize: '11-50 Employees',
    },
  });

  const onSubmit = async (data: ClientRegistrationFormData) => {
    setFormError('');
    setIsLoading(true);
    try {
      const metadata = {
        companyName: data.companyName,
        website: data.website || '',
        industry: data.industry,
        companySize: data.companySize,
      };
      const apiRes = await authService.register(
        {
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          role: 'CLIENT',
          metadata,
        },
        () => {
          const res = registerAccount(data.fullName, data.email, data.password, 'CLIENT', metadata);
          if (!res.success) {
            throw new Error(res.message || 'Unable to create Client account.');
          }
          return {
            accessToken: 'demo-jwt-client',
            user: {
              id: res.userId || `client-${Date.now()}`,
              firstName: data.fullName.trim().split(/\s+/)[0] || 'Client',
              lastName: data.fullName.trim().split(/\s+/).slice(1).join(' ') || 'Member',
              fullName: data.fullName.trim(),
              email: data.email.trim().toLowerCase(),
              role: 'CLIENT',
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
            role: 'CLIENT',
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
      setFormError(err instanceof Error ? err.message : 'Unable to create Client account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayoutShell
      badgeText="Client Organization Setup"
      headline="Hire Pre-Vetted Talent with Milestone Escrow Protection"
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <Badge variant="secondary" size="sm">Client Registration</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create Client Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Provide your hiring manager and organization details to launch projects.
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
              placeholder="e.g. Marcus Vance"
              error={errors.fullName?.message}
              leftIcon={<User className="w-4 h-4" />}
              {...register('fullName')}
            />
            <Input
              label="Work Email"
              type="email"
              placeholder="hiring@company.com"
              error={errors.email?.message}
              leftIcon={<Mail className="w-4 h-4" />}
              {...register('email')}
            />
          </div>

          <Input
            label="Password (8+ chars, 1 uppercase, 1 number)"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            leftIcon={<Lock className="w-4 h-4" />}
            {...register('password')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Company Name"
              placeholder="Apex Financial Labs"
              error={errors.companyName?.message}
              leftIcon={<Building2 className="w-4 h-4" />}
              {...register('companyName')}
            />
            <Input
              label="Company Website (Optional)"
              type="url"
              placeholder="https://apexlabs.example"
              error={errors.website?.message}
              leftIcon={<Globe className="w-4 h-4" />}
              {...register('website')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Industry"
              options={[
                { label: 'Software & FinTech', value: 'Software & FinTech' },
                { label: 'AI & Data Platforms', value: 'AI & Data Platforms' },
                { label: 'E-Commerce & Retail', value: 'E-Commerce & Retail' },
                { label: 'Healthcare & BioTech', value: 'Healthcare & BioTech' },
                { label: 'Media & Design Agency', value: 'Media & Design Agency' },
              ]}
              {...register('industry')}
            />
            <Select
              label="Company Size"
              options={[
                { label: '1-10 Employees', value: '1-10 Employees' },
                { label: '11-50 Employees', value: '11-50 Employees' },
                { label: '51-200 Employees', value: '51-200 Employees' },
                { label: '201+ Enterprise', value: '201+ Enterprise' },
              ]}
              {...register('companySize')}
            />
          </div>

          <Button type="submit" variant="secondary" className="w-full py-3" isLoading={isLoading}>
            Create Client Account
          </Button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <Link to="/register/freelancer" className="font-bold text-brand-500 hover:underline">
            Switch to Freelancer Registration
          </Link>
          <Link to="/login" className="font-bold hover:underline">
            Already have an account? Login
          </Link>
        </div>
      </div>
    </AuthLayoutShell>
  );
};
