import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Shield, Sparkles } from 'lucide-react';
import { AuthLayoutShell } from '@/pages/auth/AuthLayoutShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTranslation } from '@/hooks/useTranslation';
import { authService } from '@/services/auth.service';
import { zodFormResolver } from '@/utils/zodResolver';
import { loginSchema, type LoginFormData, type UserRole } from '@skillbridge/shared';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [role, setRole] = useState<'FREELANCER' | 'CLIENT'>('FREELANCER');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useApp();
  const { setSessionUserState } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodFormResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'admin') {
      navigate('/admin/login', { replace: true });
    } else if (tab === 'client') {
      setRole('CLIENT');
    }
  }, [searchParams, navigate]);

  const executeLogin = async (loginEmail: string, loginPass: string, preferredRole: UserRole) => {
    setError('');
    setIsLoading(true);

    try {
      const apiResult = await authService.login(
        { email: loginEmail.trim(), password: loginPass, preferredRole },
        () => {
          const localRes = login(loginEmail, loginPass, preferredRole, rememberMe);
          if (!localRes.success) {
            throw new Error(localRes.message || 'Authentication failed.');
          }
          return {
            accessToken: `demo-jwt-${(localRes.role || preferredRole).toLowerCase()}`,
            user: {
              id: `local-${Date.now()}`,
              firstName: localRes.role === 'CLIENT' ? 'Client' : 'SkillBridge',
              lastName: 'Member',
              fullName: localRes.role === 'CLIENT' ? 'Client Console' : 'SkillBridge Member',
              email: loginEmail.trim().toLowerCase(),
              role: localRes.role || preferredRole,
              accountStatus: localRes.accountStatus || 'ACTIVE',
              emailVerified: localRes.accountStatus !== 'PENDING_VERIFICATION',
              onboardingCompleted: localRes.onboardingCompleted ?? true,
            },
          };
        }
      );

      if (apiResult.source === 'LIVE_API') {
        const u = apiResult.data.user;
        setSessionUserState(
          {
            id: String(u.id),
            firstName: u.firstName,
            lastName: u.lastName,
            fullName: u.fullName,
            email: u.email,
            role: u.role,
            accountStatus: u.accountStatus,
            emailVerified: u.emailVerified,
            identityVerified: u.identityVerified ?? true,
            twoFactorEnabled: u.twoFactorEnabled ?? false,
            onboardingCompleted: u.onboardingCompleted ?? true,
            avatarUrl: u.avatarUrl,
          },
          rememberMe,
          apiResult.data.accessToken
        );
        toast.success('Signed In', `Authenticated via SkillBridge API (${u.fullName}).`);
      }

      const assignedRole = apiResult.data.user.role || preferredRole;
      const accountStatus = apiResult.data.user.accountStatus || 'ACTIVE';
      const onboardingCompleted = apiResult.data.user.onboardingCompleted ?? true;

      if (accountStatus === 'SUSPENDED') {
        navigate('/account-suspended');
        return;
      }
      if (accountStatus === 'PENDING_VERIFICATION') {
        navigate('/account-verification-pending');
        return;
      }

      if (assignedRole === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (assignedRole === 'CLIENT') {
        navigate(onboardingCompleted ? '/client/dashboard' : '/client/onboarding/welcome');
      } else {
        navigate(onboardingCompleted ? '/freelancer/dashboard' : '/freelancer/onboarding/welcome');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const onValidSubmit = (data: LoginFormData) => {
    void executeLogin(data.email, data.password, role);
  };

  const handleGoogleDemo = () => {
    const demoEmail = role === 'CLIENT' ? 'hiring@apexlabs.com' : 'swaraj@example.com';
    toast.info('Google SSO Verified', `Authenticated via Google Workspace as ${demoEmail}.`);
    void executeLogin(demoEmail, 'DemoPass123', role);
  };

  return (
    <AuthLayoutShell>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('auth.signInTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t('auth.signInSubtitle')}
          </p>
        </div>

        {/* Role Selector (Client / Freelancer only — Admin has dedicated /admin/login) */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => {
              setRole('FREELANCER');
              setError('');
            }}
            className={`py-2.5 rounded-lg transition-all ${
              role === 'FREELANCER'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-soft-sm'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('auth.freelancerPortal')}
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('CLIENT');
              setError('');
            }}
            className={`py-2.5 rounded-lg transition-all ${
              role === 'CLIENT'
                ? 'bg-white dark:bg-slate-700 text-accent-600 dark:text-accent-300 shadow-soft-sm'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('auth.clientConsole')}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onValidSubmit)} noValidate className="space-y-4">
          <Input
            label={t('auth.email')}
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            leftIcon={<Mail className="w-4 h-4" />}
            {...register('email')}
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('auth.password')}
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-brand-500 hover:underline">
                {t('auth.forgotPassword')}
              </Link>
            </div>
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.password?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('password')}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-brand-500 focus:ring-brand-500"
            />
            {t('auth.rememberMe')}
          </label>

          <Button type="submit" variant="primary" className="w-full py-3" isLoading={isLoading}>
            {t('nav.login')} ({role === 'CLIENT' ? t('auth.clientConsole') : t('auth.freelancerPortal')})
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase">
            <span className="bg-surface-bg dark:bg-dark-bg px-2 font-bold text-slate-400">Or continue with</span>
          </div>
        </div>

        <Button type="button" variant="outline" className="w-full" onClick={handleGoogleDemo}>
          <Sparkles className="w-4 h-4 text-brand-500" /> Continue with Google SSO ({role})
        </Button>

        {/* Demo Status Quick Checkers */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick Demo Accounts
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRole('FREELANCER');
                setValue('email', 'swaraj@example.com', { shouldValidate: true });
                setValue('password', 'Password1', { shouldValidate: true });
              }}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-brand-500"
            >
              Active Freelancer
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('CLIENT');
                setValue('email', 'hiring@apexlabs.com', { shouldValidate: true });
                setValue('password', 'Password1', { shouldValidate: true });
              }}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-accent-500"
            >
              Active Client
            </button>
            <button
              type="button"
              onClick={() => executeLogin('pending@skillbridge.dev', 'Password1', 'FREELANCER')}
              className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-700 dark:text-amber-300"
            >
              Pending Verification
            </button>
            <button
              type="button"
              onClick={() => executeLogin('suspended@skillbridge.dev', 'Password1', 'CLIENT')}
              className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] font-bold text-rose-700 dark:text-rose-300"
            >
              Suspended User
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-bold text-brand-500 hover:underline">
              {t('nav.signUp')}
            </Link>
          </span>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 hover:underline"
          >
            <Shield className="w-3.5 h-3.5" /> {t('auth.adminLogin')} →
          </Link>
        </div>
      </div>
    </AuthLayoutShell>
  );
};
