import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, Briefcase, Search, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { FilterSidebar, FilterGroup } from '@/components/marketplace/FilterSidebar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { useApp, Job } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const BrowseProjectsPage: React.FC = () => {
  const { jobs } = useApp();
  const { categoriesList, savedProjectIds, toggleSavedProject } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'latest' | 'recommended' | 'saved'>('latest');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [budgetFilter, setBudgetFilter] = useState('ALL');
  const [durationFilter, setDurationFilter] = useState('ALL');
  const [experienceFilter, setExperienceFilter] = useState('ALL');
  const [workModeFilter, setWorkModeFilter] = useState('ALL');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  const extractBudget = (s: string) => {
    const matches = s.replace(/,/g, '').match(/\d+/g);
    return matches ? Number(matches[matches.length - 1]) : 0;
  };

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();

    const base = jobs.filter((job) => {
      if (tab === 'saved' && !savedProjectIds.includes(job.id)) return false;

      const matchesQ =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));

      const matchesCat = categoryFilter === 'ALL' || job.category === categoryFilter;
      const bVal = extractBudget(job.budget);
      const matchesBudget =
        budgetFilter === 'ALL' ||
        (budgetFilter === 'UNDER_3000' && bVal < 3000) ||
        (budgetFilter === '3000_6000' && bVal >= 3000 && bVal <= 6000) ||
        (budgetFilter === 'OVER_6000' && bVal > 6000);

      const matchesDuration =
        durationFilter === 'ALL' ||
        (durationFilter === 'SHORT' && job.duration.toLowerCase().includes('less')) ||
        (durationFilter === 'MEDIUM' && job.duration.includes('1-3')) ||
        (durationFilter === 'LONG' && job.duration.includes('3-6'));

      const matchesExp =
        experienceFilter === 'ALL' ||
        job.experience.toLowerCase() === experienceFilter.toLowerCase();

      const matchesRemote =
        workModeFilter === 'ALL' ||
        (workModeFilter === 'REMOTE' && job.clientCountry !== 'On-Site Only');

      return (
        matchesQ &&
        matchesCat &&
        matchesBudget &&
        matchesDuration &&
        matchesExp &&
        matchesRemote
      );
    });

    if (tab === 'recommended') {
      return [...base].sort((a, b) => b.matchScore - a.matchScore);
    }
    return [...base].sort((a, b) => b.id - a.id);
  }, [
    jobs,
    tab,
    savedProjectIds,
    query,
    categoryFilter,
    budgetFilter,
    durationFilter,
    experienceFilter,
    workModeFilter,
  ]);

  const activeCount = [
    categoryFilter !== 'ALL',
    budgetFilter !== 'ALL',
    durationFilter !== 'ALL',
    experienceFilter !== 'ALL',
    workModeFilter !== 'ALL',
    query.trim().length > 0,
  ].filter(Boolean).length;

  const resetAll = () => {
    setQuery('');
    setCategoryFilter('ALL');
    setBudgetFilter('ALL');
    setDurationFilter('ALL');
    setExperienceFilter('ALL');
    setWorkModeFilter('ALL');
  };

  const groups: FilterGroup[] = [
    {
      id: 'fl-cat',
      label: 'Category',
      value: categoryFilter,
      onChange: setCategoryFilter,
      options: [{ label: 'All Categories', value: 'ALL' }, ...categoriesList.map((c) => ({ label: c.name, value: c.name }))],
    },
    {
      id: 'fl-budget',
      label: 'Budget Range',
      value: budgetFilter,
      onChange: setBudgetFilter,
      options: [
        { label: 'Any Budget', value: 'ALL' },
        { label: 'Under $3,000', value: 'UNDER_3000' },
        { label: '$3,000 – $6,000', value: '3000_6000' },
        { label: '$6,000+', value: 'OVER_6000' },
      ],
    },
    {
      id: 'fl-dur',
      label: 'Project Duration',
      value: durationFilter,
      onChange: setDurationFilter,
      options: [
        { label: 'Any Duration', value: 'ALL' },
        { label: 'Less than 1 month', value: 'SHORT' },
        { label: '1 – 3 months', value: 'MEDIUM' },
        { label: '3 – 6 months', value: 'LONG' },
      ],
    },
    {
      id: 'fl-exp',
      label: 'Experience Level',
      value: experienceFilter,
      onChange: setExperienceFilter,
      options: [
        { label: 'All Levels', value: 'ALL' },
        { label: 'Entry', value: 'Entry' },
        { label: 'Intermediate', value: 'Intermediate' },
        { label: 'Expert', value: 'Expert' },
      ],
    },
    {
      id: 'fl-mode',
      label: 'Remote / On-Site',
      value: workModeFilter,
      onChange: setWorkModeFilter,
      options: [
        { label: 'All Arrangements', value: 'ALL' },
        { label: 'Remote Friendly', value: 'REMOTE' },
      ],
    },
  ];

  const handleShare = (job: Job) => {
    const url = `${window.location.origin}/freelancer/jobs/${job.id}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    toast.success('Link Copied', url);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Browse Projects
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Search verified client contracts matched to your verified engineering stack.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/freelancer/saved-projects">
              <Button variant="outline" size="sm">
                <Bookmark className="w-3.5 h-3.5" /> Saved ({savedProjectIds.length})
              </Button>
            </Link>
            <Link to="/freelancer/recommendations">
              <Button variant="secondary" size="sm">
                <Sparkles className="w-3.5 h-3.5" /> AI Match Scores
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Tabs
            activeId={tab}
            onChange={(id) => setTab(id as typeof tab)}
            items={[
              { id: 'latest', label: 'Latest Projects', count: jobs.length },
              { id: 'recommended', label: 'Recommended for You' },
              { id: 'saved', label: 'Saved Projects', count: savedProjectIds.length },
            ]}
          />

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keyword or technology..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3">
            <FilterSidebar groups={groups} activeCount={activeCount} onReset={resetAll} />
          </aside>

          <section className="lg:col-span-9 space-y-4">
            {filteredJobs.length === 0 ? (
              <EmptyState
                icon={<Briefcase className="w-6 h-6" />}
                title="No matching projects found"
                description="Try removing some filters or switch back to Latest Projects."
                actionLabel="Reset Filters"
                onAction={resetAll}
              />
            ) : (
              filteredJobs.map((job) => {
                const isSaved = savedProjectIds.includes(job.id);
                return (
                  <Card key={job.id} hoverEffect className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="primary" size="sm">{job.category}</Badge>
                          <Badge variant="success" size="sm">
                            <Sparkles className="w-3 h-3 mr-1" /> {job.matchScore}% Match
                          </Badge>
                          <span className="text-[11px] text-slate-400">{job.postedTime}</span>
                        </div>
                        <Link
                          to={`/freelancer/jobs/${job.id}`}
                          className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {job.client} · {job.clientCountry} · {job.proposals}
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">{job.budget}</p>
                        <p className="text-[11px] text-slate-400">{job.duration} · {job.experience}</p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.map((skill) => (
                        <Badge key={skill} variant="neutral" size="sm">{skill}</Badge>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => toggleSavedProject(job.id)}>
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                          {isSaved ? 'Saved' : 'Save Project'}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleShare(job)}>
                          Share
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => navigate(`/freelancer/jobs/${job.id}`)}>
                          View Details
                        </Button>
                        <Button size="sm" variant="primary" onClick={() => navigate(`/freelancer/jobs/${job.id}/apply`)}>
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
};
