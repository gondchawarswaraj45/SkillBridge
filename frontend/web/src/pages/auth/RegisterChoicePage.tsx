import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Briefcase, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthLayoutShell } from '@/pages/auth/AuthLayoutShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const RegisterChoicePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [role, setRole] = useState<'FREELANCER' | 'CLIENT'>('FREELANCER');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const qRole = searchParams.get('role');
    if (qRole === 'client') setRole('CLIENT');
    else if (qRole === 'freelancer') setRole('FREELANCER');
  }, [searchParams]);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (fullName.length < 2) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include 1 uppercase letter and 1 number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms and Conditions to continue.');
      return;
    }

    const targetPath = role === 'CLIENT' ? '/register/client' : '/register/freelancer';
    navigate(targetPath, {
      state: {
        prefill: {
          fullName,
          email: email.trim(),
          password,
        },
      },
    });
  };

  return (
    <AuthLayoutShell
      badgeText="Join Global Talent Network"
      headline="Choose Your Role & Launch Your Workspace in Minutes"
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create your account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select Client or Freelancer below (Administrator accounts cannot be created publicly)
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('CLIENT')}
            className={`p-4 rounded-2xl border-2 text-left transition-all ${
              role === 'CLIENT'
                ? 'border-accent-500 bg-accent-50/50 dark:bg-accent-950/40 shadow-soft-sm'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <Briefcase className={`w-5 h-5 mb-2 ${role === 'CLIENT' ? 'text-accent-500' : 'text-slate-400'}`} />
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">I want to Hire Talent</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Post projects, review proposals &amp; fund milestone escrow
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole('FREELANCER')}
            className={`p-4 rounded-2xl border-2 text-left transition-all ${
              role === 'FREELANCER'
                ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 shadow-soft-sm'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <User className={`w-5 h-5 mb-2 ${role === 'FREELANCER' ? 'text-brand-500' : 'text-slate-400'}`} />
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">I want to Find Work</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Build your verified profile, win proposals &amp; earn safely
            </p>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleContinue} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="First Name"
              placeholder="Swaraj"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              leftIcon={<User className="w-4 h-4" />}
            />
            <Input
              label="Last Name"
              placeholder="Gondchawar"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              leftIcon={<User className="w-4 h-4" />}
            />
          </div>

          <Input
            label="Work Email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Password (8+ chars, A-Z, 0-9)"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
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
            />
            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              leftIcon={<Lock className="w-4 h-4" />}
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-brand-500"
            />
            <span>
              I accept SkillBridge&apos;s{' '}
              <Link to="/terms" className="text-brand-500 font-bold hover:underline">
                Terms &amp; Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-brand-500 font-bold hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <Button type="submit" variant="primary" className="w-full py-3">
            Create {role === 'CLIENT' ? 'Client' : 'Freelancer'} Account →
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-500 hover:underline">
              Login
            </Link>
          </span>
          <div className="flex gap-3">
            <Link to="/register/client" className="font-bold text-accent-600 dark:text-accent-400 hover:underline">
              Direct Client Signup
            </Link>
            <Link to="/register/freelancer" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Direct Freelancer Signup
            </Link>
          </div>
        </div>
      </div>
    </AuthLayoutShell>
  );
};
