import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  UserCheck,
  Building2,
  FileText,
  FolderCheck,
  CreditCard,
  ArrowUpRight,
  Receipt,
  RotateCcw,
  Ban,
  ShieldCheck,
  AlertCircle,
  Scale,
  Flag,
  Star,
  FolderTree,
  Tags,
  Cpu,
  Sliders,
  Video,
  MessageSquare,
  Bell,
  BarChart3,
  TrendingUp,
  Settings,
  Shield,
  ClipboardList,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { NotificationDropdown } from '@/components/common/NotificationDropdown';
import { ProfileDropdown } from '@/components/common/ProfileDropdown';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/utils/cn';
import brandMark from '@/assets/skillbridge-mark.png';

interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Users', href: '/admin/users', icon: <Users className="w-4 h-4" /> },
  { label: 'Freelancers', href: '/admin/freelancers', icon: <UserCheck className="w-4 h-4" /> },
  { label: 'Clients', href: '/admin/clients', icon: <Building2 className="w-4 h-4" /> },
  { label: 'Verifications', href: '/admin/verifications', icon: <ShieldCheck className="w-4 h-4 text-emerald-400" /> },
  { label: 'Suspended Users', href: '/admin/suspended-users', icon: <Ban className="w-4 h-4 text-rose-400" /> },
  { label: 'Projects', href: '/admin/projects', icon: <Briefcase className="w-4 h-4" /> },
  { label: 'Moderation', href: '/admin/project-moderation', icon: <AlertCircle className="w-4 h-4 text-amber-400" /> },
  { label: 'Proposals', href: '/admin/proposals', icon: <FileText className="w-4 h-4" /> },
  { label: 'Contracts', href: '/admin/contracts', icon: <FolderCheck className="w-4 h-4" /> },
  { label: 'Contract Monitor', href: '/admin/contract-monitoring', icon: <FolderCheck className="w-4 h-4 text-amber-400" /> },
  { label: 'Payments', href: '/admin/payments', icon: <CreditCard className="w-4 h-4" /> },
  { label: 'Withdrawals', href: '/admin/withdrawals', icon: <ArrowUpRight className="w-4 h-4" /> },
  { label: 'Refunds', href: '/admin/refunds', icon: <RotateCcw className="w-4 h-4" /> },
  { label: 'Transactions', href: '/admin/transactions', icon: <Receipt className="w-4 h-4" /> },
  { label: 'Disputes', href: '/admin/disputes', icon: <Scale className="w-4 h-4 text-rose-400" />, badge: 'Open' },
  { label: 'Reports', href: '/admin/reports', icon: <Flag className="w-4 h-4" /> },
  { label: 'Reviews', href: '/admin/reviews', icon: <Star className="w-4 h-4" /> },
  { label: 'Categories', href: '/admin/categories', icon: <FolderTree className="w-4 h-4" /> },
  { label: 'Skills', href: '/admin/skills', icon: <Tags className="w-4 h-4" /> },
  { label: 'AI Monitoring', href: '/admin/ai-monitoring', icon: <Cpu className="w-4 h-4 text-accent-400" /> },
  { label: 'AI Scam Monitor', href: '/admin/ai-monitoring/scams', icon: <Shield className="w-4 h-4 text-rose-400" /> },
  { label: 'AI Matching Stats', href: '/admin/ai-monitoring/matching', icon: <TrendingUp className="w-4 h-4 text-emerald-400" /> },
  { label: 'AI Configuration', href: '/admin/ai-settings', icon: <Sliders className="w-4 h-4" /> },
  { label: 'AI Usage Logs', href: '/admin/ai-logs', icon: <ClipboardList className="w-4 h-4" /> },
  { label: 'Meetings', href: '/admin/meetings', icon: <Video className="w-4 h-4" /> },
  { label: 'Messages', href: '/admin/messages', icon: <MessageSquare className="w-4 h-4" /> },
  { label: 'Notifications', href: '/admin/notifications', icon: <Bell className="w-4 h-4" /> },
  { label: 'Analytics', href: '/admin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { label: 'Revenue', href: '/admin/revenue', icon: <TrendingUp className="w-4 h-4" /> },
  { label: 'Platform Settings', href: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
  { label: 'Admin Profile', href: '/admin/profile', icon: <Shield className="w-4 h-4" /> },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: <ClipboardList className="w-4 h-4" /> },
];

interface AdminLayoutProps {
  children?: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { currentUser, logout } = useApp();
  const { clearSession } = useAuth();
  const { addAuditLog } = usePlatform();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!sidebarOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [sidebarOpen]);

  const handleLogout = () => {
    addAuditLog(currentUser.name, 'ADMIN_LOGOUT', 'Admin Session', 'Administrator signed out.');
    logout();
    clearSession();
    setSidebarOpen(false);
    navigate('/admin/login');
  };

  const renderSidebar = (onNav?: () => void) => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link to="/admin/dashboard" onClick={onNav} className="flex items-center gap-2.5 min-w-0">
          <img
            src={brandMark}
            alt="SkillBridge logo"
            className="w-8 h-8 rounded-xl object-cover shadow-soft-sm shrink-0 ring-1 ring-amber-500/40"
          />
          <div className="min-w-0">
            <span className="font-extrabold text-sm tracking-tight text-white block">SkillBridge</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              {t('sidebar.adminConsole')}
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <NotificationDropdown align="left" />
          <ThemeToggle />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onNav}
              className={cn(
                'flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all',
                active
                  ? 'bg-brand-600 text-white shadow-soft-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 shrink-0 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-800/70 flex items-center justify-between text-xs">
          <span className="text-slate-300 font-semibold truncate">{currentUser.name}</span>
          <Badge variant="danger" size="sm">ADMIN</Badge>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {t('nav.logout')} ({t('sidebar.adminConsole')})
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-surface-bg dark:bg-dark-bg text-surface-text dark:text-dark-text">
      {/* Desktop Left Sidebar (Pure Sidebar Layout, No Top Navbar) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800 shrink-0">
        {renderSidebar()}
      </aside>

      {/* Mobile Three-Dash Overlay Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm animate-fadeInBackdrop" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl animate-slideInLeft">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin sidebar"
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebar(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Compact Mobile Drawer Trigger Strip Only (Zero Desktop Top Bar) */}
        <div className="lg:hidden h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              aria-expanded={sidebarOpen}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">Admin Console</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
