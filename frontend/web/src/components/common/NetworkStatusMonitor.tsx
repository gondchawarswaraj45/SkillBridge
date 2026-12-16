import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { WifiOff, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export const NetworkStatusMonitor: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    const handleHttpError = (event: Event) => {
      const detail = (event as CustomEvent<{ status?: number }>).detail;
      const status = detail?.status;
      if (status === 401 && location.pathname !== '/session-expired') {
        navigate('/session-expired');
      } else if (status === 403 && location.pathname !== '/403') {
        navigate('/403');
      } else if (status === 503 && location.pathname !== '/maintenance') {
        navigate('/maintenance');
      } else if (status && status >= 500 && location.pathname !== '/500') {
        navigate('/500');
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('skillbridge:http-error', handleHttpError);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('skillbridge:http-error', handleHttpError);
    };
  }, [navigate, location.pathname]);

  if (!isOffline || location.pathname === '/offline') {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-[60] max-w-sm rounded-2xl bg-amber-500 text-slate-950 px-4 py-3 shadow-2xl flex items-center gap-3 text-xs font-bold"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span className="flex-1">{t('errors.offlineBanner')}</span>
      <button
        type="button"
        onClick={() => navigate('/offline')}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 text-white shrink-0"
      >
        Details <ArrowRight className="w-3 h-3" />
      </button>
    </div>
  );
};
