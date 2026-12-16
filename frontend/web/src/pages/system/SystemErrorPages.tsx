import React from 'react';
import { Link } from 'react-router-dom';
import {
  SearchX,
  ShieldBan,
  ServerCrash,
  Wrench,
  WifiOff,
  Clock,
  LockKeyhole,
  RefreshCw,
  Home,
  HelpCircle,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { SearchBar } from '@/components/common/SearchBar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';

interface SystemShellProps {
  code: string;
  badgeText: string;
  badgeVariant?: 'primary' | 'secondary' | 'danger' | 'warning';
  icon: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}

const SystemShell: React.FC<SystemShellProps> = ({
  code,
  badgeText,
  badgeVariant = 'primary',
  icon,
  title,
  description,
  children,
}) => (
  <PublicLayout>
    <section className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center shadow-soft-lg space-y-6">
        <div className="flex justify-start">
          <BackButton />
        </div>

        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-brand-500 flex items-center justify-center mx-auto">
          {icon}
        </div>

        <div className="space-y-2">
          <Badge variant={badgeVariant} size="sm">
            {badgeText} · {code}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            {description}
          </p>
        </div>

        {children}
      </div>
    </section>
  </PublicLayout>
);

export const NotFoundPage: React.FC = () => (
  <SystemShell
    code="404"
    badgeText="Page Not Found"
    icon={<SearchX className="w-8 h-8" />}
    title="We couldn't find that page"
    description="The route you requested may have moved, expired, or never existed. Search SkillBridge below or return to the previous page."
  >
    <div className="text-left">
      <SearchBar compact placeholder="Search projects, skills, or freelancers..." />
    </div>
    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
      <Link to="/">
        <Button>
          <Home className="w-4 h-4" /> Return Home
        </Button>
      </Link>
      <Link to="/projects">
        <Button variant="outline">Browse Projects</Button>
      </Link>
    </div>
  </SystemShell>
);

export const ForbiddenPage: React.FC = () => (
  <SystemShell
    code="403"
    badgeText="Forbidden"
    badgeVariant="danger"
    icon={<ShieldBan className="w-8 h-8 text-rose-500" />}
    title="You don't have permission to access this resource"
    description="This endpoint or action is restricted by SkillBridge role-based access control."
  >
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link to="/">
        <Button>
          <Home className="w-4 h-4" /> Return Home
        </Button>
      </Link>
      <Link to="/login">
        <Button variant="outline">Switch Account</Button>
      </Link>
    </div>
  </SystemShell>
);

export const ServerErrorPage: React.FC = () => (
  <SystemShell
    code="500"
    badgeText="System Error"
    badgeVariant="danger"
    icon={<ServerCrash className="w-8 h-8 text-rose-500" />}
    title="Something went wrong on our end"
    description="Our platform encountered an unexpected interruption while processing your request. Please retry or contact SkillBridge Support."
  >
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button onClick={() => window.location.reload()}>
        <RefreshCw className="w-4 h-4" /> Retry Request
      </Button>
      <Link to="/support">
        <Button variant="outline">
          <HelpCircle className="w-4 h-4" /> Contact Support
        </Button>
      </Link>
    </div>
  </SystemShell>
);

export const MaintenancePage: React.FC = () => (
  <SystemShell
    code="503"
    badgeText="Scheduled Maintenance"
    badgeVariant="warning"
    icon={<Wrench className="w-8 h-8 text-amber-500" />}
    title="SkillBridge is undergoing scheduled maintenance"
    description="We are upgrading our escrow and AI matching infrastructure. Active contracts and funds remain fully protected. Estimated completion: 30 minutes."
  >
    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs font-semibold text-amber-800 dark:text-amber-200">
      Service Status: Escrow Ledger Safe · Estimated Resume: 30m
    </div>
    <div className="flex justify-center">
      <Button variant="outline" onClick={() => window.location.reload()}>
        <RefreshCw className="w-4 h-4" /> Check Status Again
      </Button>
    </div>
  </SystemShell>
);

export const OfflinePage: React.FC = () => {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  return (
    <SystemShell
      code="OFFLINE"
      badgeText="Connectivity Check"
      badgeVariant="warning"
      icon={<WifiOff className="w-8 h-8 text-amber-500" />}
      title="No Internet Connection Detected"
      description="It looks like your device is currently offline. Draft changes stored locally remain safe until you reconnect."
    >
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Browser Network Status:{' '}
        <span className={isOnline ? 'text-emerald-600' : 'text-rose-500'}>
          {isOnline ? 'Online — Ready to Reconnect' : 'Offline'}
        </span>
      </div>
      <div className="flex justify-center gap-3">
        <Button onClick={() => window.location.reload()}>
          <RefreshCw className="w-4 h-4" /> Reconnect Check
        </Button>
        <Link to="/">
          <Button variant="outline">Home</Button>
        </Link>
      </div>
    </SystemShell>
  );
};

export const SessionExpiredPage: React.FC = () => (
  <SystemShell
    code="401"
    badgeText="Session Expired"
    badgeVariant="warning"
    icon={<Clock className="w-8 h-8 text-amber-500" />}
    title="Your session has expired"
    description="For your security, inactive sessions expire automatically. Please sign in again to continue working on SkillBridge."
  >
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link to="/login">
        <Button>Sign In Again</Button>
      </Link>
      <Link to="/">
        <Button variant="outline">Return Home</Button>
      </Link>
    </div>
  </SystemShell>
);

export const AccessDeniedPage: React.FC = () => {
  const { currentUser } = useApp();

  const homeDashboard =
    currentUser.role === 'ADMIN'
      ? '/admin/dashboard'
      : currentUser.role === 'CLIENT'
      ? '/client/dashboard'
      : '/freelancer/dashboard';

  return (
    <SystemShell
      code="RBAC"
      badgeText="Access Denied"
      badgeVariant="danger"
      icon={<LockKeyhole className="w-8 h-8 text-rose-500" />}
      title="Role permission required"
      description="Your active workspace role does not have permission to view this section."
    >
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
        <span className="text-slate-500 dark:text-slate-400">Current Signed-In Role</span>
        <Badge variant="primary" size="sm">
          {currentUser.role}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to={homeDashboard}>
          <Button>Go to My Dashboard</Button>
        </Link>
        <Link to="/login">
          <Button variant="outline">Sign In with Different Account</Button>
        </Link>
      </div>
    </SystemShell>
  );
};
