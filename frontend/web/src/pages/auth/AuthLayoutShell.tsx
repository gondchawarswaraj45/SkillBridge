import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield } from 'lucide-react';
import { Navbar } from '@/components/common/Navbar';
import { BackButton } from '@/components/common/BackButton';
import heroImage from '@/assets/hero-banner.jpg';
import brandMark from '@/assets/skillbridge-mark.png';

interface AuthLayoutShellProps {
  children: React.ReactNode;
  badgeText?: string;
  headline?: string;
  quote?: string;
  quoteAuthor?: string;
  quoteRole?: string;
  isAdmin?: boolean;
}

export const AuthLayoutShell: React.FC<AuthLayoutShellProps> = ({
  children,
  badgeText = 'AI-Powered Freelancing',
  headline = 'Unlock High-Impact Global Opportunities with AI',
  quote = 'SkillBridge transformed our delivery pipeline. Explainable AI matching nailed our tech stack immediately, and milestone escrow gave everyone complete confidence.',
  quoteAuthor = 'Marcus Vance',
  quoteRole = 'VP Engineering, Apex Financial Labs',
  isAdmin = false,
}) => {
  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isAdmin ? 'bg-slate-950 text-slate-100' : 'bg-surface-bg dark:bg-dark-bg'
      }`}
    >
      {!isAdmin && <Navbar />}

      <div className="flex-1 flex">
        {/* Left Form Area */}
        <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14 max-w-2xl mx-auto w-full">
          {isAdmin ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BackButton />
                <Link to="/" className="flex items-center gap-2">
                  <img
                    src={brandMark}
                    alt="SkillBridge logo"
                    className="w-9 h-9 rounded-xl object-cover shadow-soft-sm ring-1 ring-amber-500/40"
                  />
                  <span className="font-extrabold text-xl tracking-tight hidden sm:inline text-white">
                    Skill<span className="text-amber-400">Bridge</span>
                  </span>
                </Link>
              </div>
              <Link to="/" className="text-xs font-bold text-slate-400 hover:text-white hover:underline">
                Back to Homepage
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <BackButton />
              <span className="text-xs font-semibold text-slate-400">SkillBridge Auth</span>
            </div>
          )}

          <div className="py-6">{children}</div>

          <p className="text-[11px] text-slate-400 text-center">
            Protected by SkillBridge RBAC Security &amp; Milestone Escrow Custody
          </p>
        </div>

        {/* Right Marketing / Governance Panel */}
      <div
        className={`hidden lg:flex flex-1 relative text-white p-14 flex-col justify-between overflow-hidden ${
          isAdmin
            ? 'bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 border-l border-slate-800'
            : 'bg-gradient-to-br from-brand-600 via-indigo-700 to-accent-700'
        }`}
      >
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm">
            {isAdmin ? <Shield className="w-3.5 h-3.5 text-amber-400" /> : <Sparkles className="w-3.5 h-3.5" />}
            {badgeText}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-md leading-tight">
            {headline}
          </h2>
        </div>

        <div className="relative z-10 space-y-3 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 max-w-md">
          <p className="text-sm italic font-medium text-slate-100">&ldquo;{quote}&rdquo;</p>
          <div className="flex items-center gap-3 pt-2">
            <div className="w-8 h-8 rounded-full bg-white/25 font-bold flex items-center justify-center text-xs">
              {quoteAuthor
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <p className="text-xs font-bold">{quoteAuthor}</p>
              <p className="text-[11px] text-slate-300">{quoteRole}</p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
