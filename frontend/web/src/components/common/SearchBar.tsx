import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface SearchBarProps {
  defaultScope?: 'projects' | 'skills' | 'freelancers';
  placeholder?: string;
  compact?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  defaultScope = 'projects',
  placeholder = 'Search projects, skills, or vetted freelancers...',
  compact = false,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'projects' | 'skills' | 'freelancers'>(defaultScope);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const encoded = encodeURIComponent(query.trim());
    if (scope === 'freelancers') {
      navigate(encoded ? `/freelancers?q=${encoded}` : '/freelancers');
    } else {
      navigate(encoded ? `/projects?q=${encoded}&scope=${scope}` : '/projects');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-soft-md ${
        compact ? 'p-1.5' : 'p-2'
      }`}
    >
      <div className="flex-1 flex items-center gap-2 px-3">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full py-2 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <select
          aria-label="Search Scope"
          value={scope}
          onChange={(e) => setScope(e.target.value as 'projects' | 'skills' | 'freelancers')}
          className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="projects">Projects</option>
          <option value="skills">Skills</option>
          <option value="freelancers">Freelancers</option>
        </select>

        <Button type="submit" variant="primary" size={compact ? 'sm' : 'md'} className="shrink-0">
          Search
        </Button>
      </div>
    </form>
  );
};
