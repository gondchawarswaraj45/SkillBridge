import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Settings, HelpCircle, LogOut, DollarSign } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';

export const ProfileDropdown: React.FC = () => {
  const { currentUser, logout } = useApp();
  const { clearSession } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const profilePath =
    currentUser.role === 'ADMIN'
      ? '/admin/profile'
      : currentUser.role === 'CLIENT'
      ? '/client/profile'
      : '/freelancer/profile';

  const financePath =
    currentUser.role === 'ADMIN'
      ? '/admin/transactions'
      : currentUser.role === 'CLIENT'
      ? '/client/billing'
      : '/freelancer/earnings';

  const settingsPath =
    currentUser.role === 'ADMIN' ? '/admin/settings' : '/settings';

  const handleLogout = () => {
    setOpen(false);
    logout();
    clearSession();
    navigate(currentUser.role === 'ADMIN' ? '/admin/login' : '/login');
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={currentUser.name} size="sm" status="online" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-50 animate-fadeIn">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 space-y-1">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              {currentUser.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
            <Badge
              variant={
                currentUser.role === 'ADMIN'
                  ? 'danger'
                  : currentUser.role === 'CLIENT'
                  ? 'secondary'
                  : 'primary'
              }
              size="sm"
            >
              {currentUser.role}
            </Badge>
          </div>

          <div className="p-1.5 space-y-0.5 text-xs font-semibold">
            <Link
              to={profilePath}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <User className="w-3.5 h-3.5" /> My Profile
            </Link>
            <Link
              to={financePath}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <DollarSign className="w-3.5 h-3.5" />
              {currentUser.role === 'FREELANCER' ? 'Earnings & Wallet' : 'Payments & Ledger'}
            </Link>
            <Link
              to={settingsPath}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Settings className="w-3.5 h-3.5" /> Settings
            </Link>
            <Link
              to="/faq"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Help &amp; FAQ
            </Link>
            <hr className="my-1 border-slate-100 dark:border-slate-800" />
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
