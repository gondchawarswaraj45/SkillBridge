import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { zodFormResolver } from '@/utils/zodResolver';
import { resetPasswordSchema, type ResetPasswordFormData } from '@skillbridge/shared';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetUserPassword } = useApp();
  const toast = useToast();

  const targetEmail = searchParams.get('email') || '';
  const resetToken = searchParams.get('token') || 'demo-reset-token';
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodFormResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    await authService.resetPassword(
      { email: targetEmail, token: resetToken, newPassword: data.newPassword },
      () => ({ updated: true, message: 'Password updated locally.' })
    );
    if (targetEmail) {
      resetUserPassword(targetEmail, data.newPassword);
    }
    toast.success('Password Reset', 'Your password has been updated. Please sign in.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-10 bg-surface-bg dark:bg-dark-bg transition-colors">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <BackButton />
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <Card className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Set New Password</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {targetEmail
                ? `Updating credentials for ${targetEmail}`
                : 'Choose a strong password for your SkillBridge account.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="New Password (8+ chars, 1 uppercase, 1 number)"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.newPassword?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('newPassword')}
            />

            <Input
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              {...register('confirmPassword')}
            />

            <Button type="submit" variant="primary" className="w-full py-2.5">
              <CheckCircle2 className="w-4 h-4" /> Reset Password
            </Button>
          </form>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            <Link to="/login" className="font-bold text-brand-500 hover:underline">
              Back to Sign In
            </Link>
          </div>
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Identity &amp; Recovery</p>
    </div>
  );
};
