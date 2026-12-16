import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { zodFormResolver } from '@/utils/zodResolver';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@skillbridge/shared';

export const ForgotPasswordPage: React.FC = () => {
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodFormResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    const cleanEmail = data.email.trim();
    await authService.forgotPassword(cleanEmail, () => ({
      dispatched: true,
      message: `Recovery instructions ready for ${cleanEmail}.`,
    }));
    setSentEmail(cleanEmail);
    toast.success('Reset Link Dispatched', `Recovery instructions ready for ${cleanEmail}.`);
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Forgot Password?</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your registered work email and we&apos;ll send a secure reset link.
            </p>
          </div>

          {sentEmail ? (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Recovery Link Ready</p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                A password reset token has been generated for <span className="font-bold">{sentEmail}</span>.
              </p>
              <Link to={`/reset-password?email=${encodeURIComponent(sentEmail)}`} className="block pt-2">
                <Button variant="primary" size="sm" className="w-full">
                  Open Reset Password Page →
                </Button>
              </Link>
              <Link to="/login" className="block text-xs font-bold text-slate-500 hover:underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                leftIcon={<Mail className="w-4 h-4" />}
                {...register('email')}
              />
              <Button type="submit" variant="primary" className="w-full py-2.5">
                Send Reset Link
              </Button>
            </form>
          )}
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Identity &amp; Recovery</p>
    </div>
  );
};
