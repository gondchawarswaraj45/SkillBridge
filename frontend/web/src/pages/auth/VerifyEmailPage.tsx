import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Edit3, MailCheck, RefreshCw } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { zodFormResolver } from '@/utils/zodResolver';
import { verifyEmailSchema, type VerifyEmailFormData } from '@skillbridge/shared';

export const VerifyEmailPage: React.FC = () => {
  const { currentUser, markEmailVerified, updateCurrentUserEmail } = useApp();
  const { sessionUser, setSessionUserState } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const targetEmail = sessionUser?.email || currentUser.email;

  const [countdown, setCountdown] = useState(30);
  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(targetEmail);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyEmailFormData>({
    resolver: zodFormResolver(verifyEmailSchema),
    defaultValues: { otp: '123456' },
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const onVerifySubmit = async (data: VerifyEmailFormData) => {
    setServerError('');
    const otp = data.otp.trim();
    const res = await authService.verifyEmail({ email: targetEmail, otp }, () => {
      if (otp !== '123456') {
        return {
          verified: false,
          message: 'Invalid verification code. Please enter the 6-digit demo code 123456.',
        };
      }
      return { verified: true, message: 'Email verified.' };
    });

    if (!res.data.verified) {
      setServerError(res.data.message);
      return;
    }

    markEmailVerified();
    if (sessionUser) {
      setSessionUserState(
        {
          ...sessionUser,
          emailVerified: true,
          accountStatus: 'ACTIVE',
        },
        true
      );
    }
    toast.success('Email Verified', 'Your email address has been confirmed.');
    navigate('/auth/success');
  };

  const handleResend = async () => {
    setCountdown(30);
    await authService.resendOtp(targetEmail, () => ({
      sent: true,
      message: `A fresh 6-digit OTP was sent to ${targetEmail} (Demo OTP: 123456).`,
    }));
    toast.info('Code Resent', `A fresh 6-digit OTP was sent to ${targetEmail} (Demo OTP: 123456).`);
  };

  const handleChangeEmailSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.includes('@')) {
      toast.error('Invalid Email', 'Enter a valid email address.');
      return;
    }
    updateCurrentUserEmail(newEmail);
    if (sessionUser) {
      setSessionUserState({ ...sessionUser, email: newEmail.trim().toLowerCase() }, true);
    }
    setEditingEmail(false);
    setCountdown(30);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-10 bg-surface-bg dark:bg-dark-bg transition-colors">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <BackButton />
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <Card className="p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center mx-auto">
              <MailCheck className="w-7 h-7" />
            </div>
            <Badge variant="warning" size="sm">Verification Required</Badge>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Verify Your Email</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              We sent a 6-digit verification code to{' '}
              <span className="font-extrabold text-slate-900 dark:text-white">{targetEmail}</span>.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-xs text-brand-800 dark:text-brand-200 text-center">
            Demo Verification OTP Code: <code className="font-extrabold">123456</code>
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {editingEmail ? (
            <form onSubmit={handleChangeEmailSave} className="space-y-3">
              <Input
                label="New Email Address"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingEmail(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save &amp; Resend OTP
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit(onVerifySubmit)} noValidate className="space-y-4">
              <Input
                label="6-Digit OTP Code"
                type="text"
                maxLength={6}
                placeholder="123456"
                error={errors.otp?.message}
                {...register('otp')}
              />
              <Button type="submit" variant="primary" className="w-full py-2.5">
                <CheckCircle2 className="w-4 h-4" /> Verify Email &amp; Continue
              </Button>
            </form>
          )}

          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={countdown > 0}
              onClick={handleResend}
              className="inline-flex items-center gap-1 font-bold text-brand-600 dark:text-brand-400 disabled:text-slate-400"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
            </button>

            <button
              type="button"
              onClick={() => setEditingEmail((v) => !v)}
              className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300 hover:text-brand-500"
            >
              <Edit3 className="w-3.5 h-3.5" /> Change Email
            </button>
          </div>
        </Card>
      </div>

      <p className="text-center text-xs text-slate-400">SkillBridge Identity Verification</p>
    </div>
  );
};
