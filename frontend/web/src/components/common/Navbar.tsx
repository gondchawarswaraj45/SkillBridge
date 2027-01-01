import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { ProfileDropdown } from '@/components/common/ProfileDropdown';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/utils/cn';
import type { TranslationKey } from '@skillbridge/shared';
import brandMark from '@/assets/skillbridge-mark.png';

const NAV_LINKS: Array<{ key: TranslationKey; to: string; paths: string[] }> = [
  { key: 'nav.home', to: '/', paths: ['/'] },
  { key: 'nav.findFreelancers', to: '/freelancers', paths: ['/freelancers', '/talent'] },
  { key: 'nav.findProjects', to: '/projects', paths: ['/projects', '/marketplace'] },
  { key: 'nav.howItWorks', to: '/how-it-works', paths: ['/how-it-works'] },
  { key: 'nav.aboutUs', to: '/about', paths: ['/about'] },
  { key: 'nav.faq', to: '/faq', paths: ['/faq', '/help', '/support'] },
];

export const Navbar: React.FC = () => {
  const { currentUser, isAuthenticated, logout } = useApp();
  const { clearSession } = useAuth();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [mobileMenuOpen]);

  const isActive = (paths: string[]) => paths.includes(location.pathname);

  const handleLogout = () => {
    logout();
    clearSession();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const dashboardHref =
    currentUser.role === 'ADMIN'
      ? '/admin/dashboard'
      : currentUser.role === 'CLIENT'
      ? '/client/dashboard'
      : '/freelancer/dashboard';

  return (
    <header className="sticky top-0 z-50 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-surface-border dark:border-slate-800 transition-colors shadow-soft-sm">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src={brandMark}
            alt="SkillBridge logo"
            className="w-9 h-9 rounded-xl object-cover shadow-soft-sm transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            Skill<span className="text-brand-500">Bridge</span>
          </span>
        </Link>

        {/* Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.paths);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'h-9 px-3.5 rounded-xl inline-flex items-center text-sm font-semibold whitespace-nowrap transition-colors shrink-0',
                  active
                    ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        {/* Uniform Height & Shape Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:inline-flex">
            <LanguageSelector />
          </div>

          <ThemeToggle />

          {!isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <Link to="/login" className="shrink-0">
                <Button
                  variant={isActive(['/login']) ? 'secondary' : 'outline'}
                  className="h-9 px-4 rounded-xl text-sm font-semibold whitespace-nowrap"
                >
                  {t('nav.login')}
                </Button>
              </Link>
              <Link to="/register" className="shrink-0">
                <Button
                  variant="primary"
                  className="h-9 px-4 rounded-xl text-sm font-semibold whitespace-nowrap"
                >
                  {t('nav.signUp')}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <Link to={dashboardHref} className="shrink-0">
                <Button
                  variant="primary"
                  className="h-9 px-4 rounded-xl text-sm font-semibold whitespace-nowrap gap-1.5"
                >
                  {t('nav.dashboard')} <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              <ProfileDropdown />
            </div>
          )}

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pt-3 pb-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-lg animate-fadeIn">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                'block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                isActive(item.paths)
                  ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              )}
            >
              {t(item.key)}
            </Link>
          ))}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">{t('nav.language')}</span>
            <LanguageSelector />
          </div>

          {!isAuthenticated ? (
            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center text-sm font-semibold"
              >
                {t('nav.signUp')}
              </Link>
            </div>
          ) : (
            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <Link
                to={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center text-sm font-semibold"
              >
                {t('nav.dashboard')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="h-10 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 flex items-center justify-center gap-1.5 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" /> {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
