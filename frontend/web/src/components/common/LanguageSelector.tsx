import React from 'react';
import { Globe } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useAuth();

  return (
    <div className="h-9 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs shrink-0">
      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <select
        aria-label="Select Language"
        value={language}
        onChange={(e) => setLanguage(e.target.value as 'en' | 'es' | 'fr' | 'hi' | 'de')}
        className="bg-transparent font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
      >
        <option value="en" className="dark:bg-slate-900">EN</option>
        <option value="es" className="dark:bg-slate-900">ES</option>
        <option value="fr" className="dark:bg-slate-900">FR</option>
        <option value="hi" className="dark:bg-slate-900">HI</option>
        <option value="de" className="dark:bg-slate-900">DE</option>
      </select>
    </div>
  );
};
