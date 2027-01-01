import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import brandMark from '@/assets/skillbridge-mark.png';

export const AdminLoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('123456');
  const [requireTwoFactor, setRequireTwoFactor] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useApp();
  const { addAuditLog } = usePlatform();
  const navigate = useNavigate();

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Enter administrator username and password.');
      return;
    }

    if (requireTwoFactor && otpCode.trim() !== '123456') {
      setError('Invalid 2FA verification code. Enter demo code 123456.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = login(identifier, password, 'ADMIN');
      setIsLoading(false);

      if (!res.success) {
        setError(res.message || 'Invalid administrator credentials.');
        return;
      }

      addAuditLog('Super Admin', 'ADMIN_LOGIN', 'Admin Console', 'Authenticated into platform governance portal.');
      navigate('/admin/dashboard');
    }, 300);
  };

  return (
    <div className="dark min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <img
              src={brandMark}
              alt="SkillBridge logo"
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-amber-500/40"
            />
            <div>
              <p className="font-extrabold text-base tracking-tight text-white leading-none">
                Skill<span className="text-amber-400">Bridge</span>
              </p>
              <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                Restricted Admin Console
              </p>
            </div>
          </div>
          <Badge variant="danger" size="sm">
            <Shield className="w-3 h-3 mr-1" /> Admin Only
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Admin Console Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Authorized system administrators only. Public navigation and self-service password recovery are disabled on this endpoint.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
          <p>
            <span className="font-bold">Operator Credentials:</span>{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-bold">admin</code> · Password{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-bold">admin123</code>
          </p>
          <p className="text-[11px] text-amber-300/80">Demo 2FA Code: 123456</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 flex items-center gap-2 text-xs font-semibold text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminSubmit} className="space-y-4">
          <Input
            label="Admin Username"
            type="text"
            placeholder="admin"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
            leftIcon={<Shield className="w-4 h-4" />}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-slate-400 hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={requireTwoFactor}
              onChange={(e) => setRequireTwoFactor(e.target.checked)}
              className="rounded border-slate-700"
            />
            Enforce Two-Factor Verification (2FA)
          </label>

          {requireTwoFactor && (
            <Input
              label="6-Digit Authenticator OTP"
              type="text"
              maxLength={6}
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              leftIcon={<KeyRound className="w-4 h-4" />}
            />
          )}

          <Button type="submit" variant="primary" className="w-full py-3" isLoading={isLoading}>
            Sign In to Admin Portal
          </Button>
        </form>
      </div>
    </div>
  );
};
