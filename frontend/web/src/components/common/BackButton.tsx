import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useTranslation } from '@/hooks/useTranslation';

interface BackButtonProps {
  label?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ label, className }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={cn(
        'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold',
        'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200',
        'border border-slate-200 dark:border-slate-700 shadow-soft-sm',
        'hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition-all',
        className
      )}
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{label ?? t('common.back')}</span>
    </button>
  );
};
