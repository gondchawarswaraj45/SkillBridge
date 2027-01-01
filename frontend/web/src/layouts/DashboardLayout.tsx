import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  FileText,
  Briefcase,
  FolderKanban,
  User,
  Sparkles,
  MessageSquare,
  Video,
  DollarSign,
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  PlusCircle,
  Users,
  Handshake,
  FolderCheck,
  CreditCard,
  Bookmark,
  ArrowRightLeft,
  ShieldAlert,
  Calendar,
  Star,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { NotificationDropdown } from '@/components/common/NotificationDropdown';
import { ProfileDropdown } from '@/components/common/ProfileDropdown';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/utils/cn';
import brandMark from '@/assets/skillbridge-mark.png';

interface DashboardLayoutProps {
  role?: 'freelancer' | 'client' | 'admin';
  userName?: string;
  userEmail?: string;
  children?: React.ReactNode;
}

interface SidebarItem {
  label: string;
  href: string;
  matchPrefixes?: string[];
  icon: React.ReactNode;
  badge?: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  role: propRole,
  userName,
  userEmail,
  children,
}) => {
  const { currentUser, switchRole, logout, proposals, jobs, freelancers } = useApp();
  const { clearSession } = useAuth();
  const { unreadNotificationsCount } = usePlatform();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!sidebarOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [sidebarOpen]);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Admin role must never render inside Client/Freelancer DashboardLayout
  if (propRole === 'admin' || (!propRole && currentUser.role === 'ADMIN')) {
    return <AdminLayout>{children}</AdminLayout>;
  }

  const effectiveRole: 'freelancer' | 'client' =
    propRole === 'client' || propRole === 'freelancer'
      ? propRole
      : currentUser.role === 'CLIENT'
      ? 'client'
      : 'freelancer';

  const displayName = userName || currentUser.name;
  const displayEmail = userEmail || currentUser.email;

  const activeProposalCount = proposals.filter(
    (p) => p.status === 'SUBMITTED' || p.status === 'SHORTLISTED'
  ).length;

  const freelancerNav: SidebarItem[] = [
    { label: t('sidebar.dashboard'), href: '/freelancer/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      label: t('sidebar.browseProjects'),
      href: '/freelancer/jobs',
      matchPrefixes: ['/freelancer/jobs', '/freelancer/saved-projects', '/freelancer/recommendations'],
      icon: <Search className="w-4 h-4" />,
    },
    {
      label: t('sidebar.myProposals'),
      href: '/freelancer/proposals',
      matchPrefixes: ['/freelancer/proposals'],
      icon: <FileText className="w-4 h-4" />,
      badge: activeProposalCount > 0 ? String(activeProposalCount) : undefined,
    },
    {
      label: t('sidebar.myProjects'),
      href: '/freelancer/projects',
      matchPrefixes: ['/freelancer/projects', '/freelancer/contracts', '/workspace'],
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      label: 'Project Monitoring',
      href: '/freelancer/projects/1/monitoring',
      matchPrefixes: ['/freelancer/projects/1/monitoring'],
      icon: <FolderKanban className="w-4 h-4 text-brand-500" />,
      badge: 'AI',
    },
    {
      label: 'My Portfolio',
      href: '/freelancer/portfolio',
      matchPrefixes: ['/freelancer/portfolio'],
      icon: <FolderKanban className="w-4 h-4" />,
    },
    {
      label: t('sidebar.aiCareerCenter'),
      href: '/freelancer/ai',
      matchPrefixes: ['/freelancer/ai', '/ai/'],
      icon: <Sparkles className="w-4 h-4 text-accent-500" />,
      badge: 'AI',
    },
    {
      label: t('sidebar.aiSecurity'),
      href: '/ai-security',
      matchPrefixes: ['/ai-security', '/report', '/reports'],
      icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
    },
    {
      label: t('sidebar.messages'),
      href: '/freelancer/messages',
      matchPrefixes: ['/freelancer/messages', '/messages'],
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      label: t('sidebar.meetings'),
      href: '/freelancer/meetings',
      matchPrefixes: ['/freelancer/meetings', '/meetings'],
      icon: <Video className="w-4 h-4" />,
    },
    {
      label: t('sidebar.calendar'),
      href: '/freelancer/calendar',
      matchPrefixes: ['/freelancer/calendar', '/calendar'],
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      label: t('sidebar.reviews'),
      href: '/freelancer/reviews',
      matchPrefixes: ['/freelancer/reviews', '/reviews'],
      icon: <Star className="w-4 h-4 text-amber-500" />,
    },
    {
      label: t('sidebar.earnings'),
      href: '/freelancer/earnings',
      matchPrefixes: ['/freelancer/earnings', '/freelancer/wallet', '/freelancer/withdraw', '/freelancer/transactions'],
      icon: <DollarSign className="w-4 h-4" />,
    },
    {
      label: t('sidebar.profilePortfolio'),
      href: '/freelancer/profile',
      matchPrefixes: ['/freelancer/profile', '/freelancer/resume'],
      icon: <User className="w-4 h-4" />,
    },
    {
      label: t('sidebar.notifications'),
      href: '/freelancer/notifications',
      matchPrefixes: ['/freelancer/notifications', '/notifications'],
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotificationsCount > 0 ? String(unreadNotificationsCount) : undefined,
    },
    {
      label: t('sidebar.settings'),
      href: '/freelancer/settings',
      matchPrefixes: ['/freelancer/settings', '/settings'],
      icon: <Settings className="w-4 h-4" />,
    },
    {
      label: t('sidebar.helpSupport'),
      href: '/freelancer/support',
      matchPrefixes: ['/freelancer/support', '/help', '/support'],
      icon: <HelpCircle className="w-4 h-4" />,
    },
  ];

  const clientNav: SidebarItem[] = [
    { label: t('sidebar.dashboard'), href: '/client/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      label: t('sidebar.postProject'),
      href: '/client/projects/new',
      matchPrefixes: ['/client/projects/new', '/client/post-job'],
      icon: <PlusCircle className="w-4 h-4 text-brand-500" />,
    },
    {
      label: t('sidebar.myProjects'),
      href: '/client/projects',
      matchPrefixes: ['/client/projects'],
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      label: 'Project Monitoring',
      href: '/client/projects/1/monitoring',
      matchPrefixes: ['/client/projects/1/monitoring'],
      icon: <FolderKanban className="w-4 h-4 text-brand-500" />,
      badge: 'AI',
    },
    {
      label: t('sidebar.findTalent'),
      href: '/client/freelancers',
      matchPrefixes: ['/client/freelancers', '/talent'],
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: 'Saved Freelancers',
      href: '/client/saved-freelancers',
      icon: <Bookmark className="w-4 h-4" />,
    },
    {
      label: t('sidebar.proposals'),
      href: '/client/proposals',
      matchPrefixes: ['/client/proposals'],
      icon: <FileText className="w-4 h-4" />,
      badge: activeProposalCount > 0 ? String(activeProposalCount) : undefined,
    },
    {
      label: 'Hired Freelancers',
      href: '/client/hired',
      matchPrefixes: ['/client/hired', '/client/hire'],
      icon: <Handshake className="w-4 h-4" />,
    },
    {
      label: t('sidebar.contracts'),
      href: '/client/contracts',
      matchPrefixes: ['/client/contracts', '/workspace'],
      icon: <FolderCheck className="w-4 h-4" />,
    },
    {
      label: t('sidebar.aiStudio'),
      href: '/client/ai',
      matchPrefixes: ['/client/ai', '/ai/'],
      icon: <Sparkles className="w-4 h-4 text-accent-500" />,
      badge: 'AI',
    },
    {
      label: t('sidebar.aiSecurity'),
      href: '/ai-security',
      matchPrefixes: ['/ai-security', '/report', '/reports'],
      icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
    },
    {
      label: t('sidebar.billing'),
      href: '/client/payments',
      matchPrefixes: ['/client/payments', '/client/billing', '/client/transactions'],
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      label: t('sidebar.messages'),
      href: '/client/messages',
      matchPrefixes: ['/client/messages', '/messages'],
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      label: t('sidebar.meetings'),
      href: '/client/meetings',
      matchPrefixes: ['/client/meetings', '/meetings'],
      icon: <Video className="w-4 h-4" />,
    },
    {
      label: t('sidebar.calendar'),
      href: '/client/calendar',
      matchPrefixes: ['/client/calendar', '/calendar'],
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      label: t('sidebar.reviews'),
      href: '/client/reviews',
      matchPrefixes: ['/client/reviews', '/reviews'],
      icon: <Star className="w-4 h-4 text-amber-500" />,
    },
    {
      label: 'Company Profile',
      href: '/client/profile',
      matchPrefixes: ['/client/profile'],
      icon: <User className="w-4 h-4" />,
    },
    {
      label: t('sidebar.notifications'),
      href: '/client/notifications',
      matchPrefixes: ['/client/notifications', '/notifications'],
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotificationsCount > 0 ? String(unreadNotificationsCount) : undefined,
    },
    {
      label: t('sidebar.settings'),
      href: '/client/settings',
      matchPrefixes: ['/client/settings', '/settings'],
      icon: <Settings className="w-4 h-4" />,
    },
    {
      label: t('sidebar.helpSupport'),
      href: '/client/support',
      matchPrefixes: ['/client/support', '/help', '/support'],
      icon: <HelpCircle className="w-4 h-4" />,
    },
  ];

  const currentNav = effectiveRole === 'client' ? clientNav : freelancerNav;

  const isNavItemActive = (item: SidebarItem) => {
    if (location.pathname === item.href) return true;
    if (item.href === '/client/projects' && location.pathname === '/client/projects/new') return false;
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));
    }
    return false;
  };

  const handleLogout = () => {
    logout();
    clearSession();
    setSidebarOpen(false);
    navigate('/login');
  };

  const handleRoleToggle = () => {
    const targetRole = effectiveRole === 'client' ? 'FREELANCER' : 'CLIENT';
    switchRole(targetRole);
    setSidebarOpen(false);
    navigate(targetRole === 'CLIENT' ? '/client/dashboard' : '/freelancer/dashboard');
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    const targetBase = effectiveRole === 'client' ? '/client/freelancers' : '/freelancer/jobs';
    setSidebarOpen(false);
    navigate(q ? `${targetBase}?q=${encodeURIComponent(q)}` : targetBase);
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const quickSuggestions =
    trimmedQuery.length >= 2
      ? effectiveRole === 'client'
        ? freelancers
            .filter(
              (f) =>
                f.name.toLowerCase().includes(trimmedQuery) ||
                f.title.toLowerCase().includes(trimmedQuery)
            )
            .slice(0, 4)
            .map((f) => ({
              id: f.id,
              title: f.name,
              sub: f.title,
              href: `/client/freelancers/${f.id}`,
            }))
        : jobs
            .filter((j) => j.title.toLowerCase().includes(trimmedQuery))
            .slice(0, 4)
            .map((j) => ({
              id: j.id,
              title: j.title,
              sub: j.category,
              href: `/freelancer/jobs/${j.id}`,
            }))
      : [];

  const renderSidebarBody = (onNavigate?: () => void) => (
    <>
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <Link to="/" onClick={onNavigate} className="flex items-center gap-2 group min-w-0">
            <img
              src={brandMark}
              alt="SkillBridge logo"
              className="w-8 h-8 rounded-xl object-cover shadow-soft-sm shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <div className="min-w-0">
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white block leading-none">
                Skill<span className="text-brand-500">Bridge</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-500 block mt-0.5">
                {effectiveRole} Workspace
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <NotificationDropdown align="left" />
            <ThemeToggle />
          </div>
        </div>

        {/* Sidebar Quick Search */}
        <div className="relative">
          <form onSubmit={handleGlobalSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                effectiveRole === 'client' ? 'Search freelancers...' : 'Search projects...'
              }
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </form>

          {quickSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-40">
              {quickSuggestions.map((item) => (
                <Link
                  key={item.id}
                  to={item.href}
                  onClick={() => {
                    setSearchQuery('');
                    onNavigate?.();
                  }}
                  className="block px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <span className="font-bold text-slate-900 dark:text-white block truncate">{item.title}</span>
                  <span className="text-[10px] text-slate-400 block truncate">{item.sub}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {currentNav.map((item) => {
          const active = isNavItemActive(item);
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                active
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 hover:translate-x-0.5'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={active ? 'text-white' : ''}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    'text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {effectiveRole === 'client' ? 'Escrow Balance:' : 'Available:'}
          </span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
            ${currentUser.balance.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRoleToggle}
            className="flex-1 h-9 flex items-center justify-center gap-1.5 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span className="truncate">
              {effectiveRole === 'client' ? t('sidebar.switchToFreelancer') : t('sidebar.switchToClient')}
            </span>
          </button>
          <LanguageSelector />
        </div>

        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <Link
            to={effectiveRole === 'client' ? '/client/profile' : '/freelancer/profile'}
            onClick={onNavigate}
            className="flex items-center gap-2.5 flex-1 min-w-0"
          >
            <Avatar name={displayName} size="sm" status="online" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{displayName}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">{displayEmail}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-surface-bg dark:bg-dark-bg text-surface-text dark:text-dark-text transition-colors">
      {/* Desktop Left-Side Sidebar (Pure Sidebar Layout, No Top Navbar) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors shrink-0">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Three-Dash Overlay Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-fadeInBackdrop"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl animate-slideInLeft">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarBody(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Compact Mobile Drawer Trigger Strip (Only Visible < lg; Zero Desktop Top Bar) */}
        <div className="lg:hidden h-14 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 flex items-center justify-between gap-3 shrink-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation drawer"
              aria-expanded={sidebarOpen}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Badge variant={effectiveRole === 'client' ? 'secondary' : 'primary'} size="sm">
              {effectiveRole.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <ProfileDropdown />
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div key={location.pathname} className="max-w-7xl mx-auto space-y-8 animate-pageEnter">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
};
