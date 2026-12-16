import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  CheckSquare,
  GitCompare,
  MapPin,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { FilterSidebar, FilterGroup } from '@/components/marketplace/FilterSidebar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { useApp, FreelancerDirectoryItem } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const ClientFindFreelancersPage: React.FC = () => {
  const { freelancers, jobs, inviteFreelancer } = useApp();
  const { categoriesList, skillsList, savedFreelancerIds, toggleSavedFreelancer } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [experienceFilter, setExperienceFilter] = useState('ALL');
  const [rateFilter, setRateFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [locationFilter, setLocationFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [projectsFilter, setProjectsFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'rating' | 'experience' | 'price' | 'relevant'>('relevant');

  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [hireTarget, setHireTarget] = useState<FreelancerDirectoryItem | null>(null);
  const [selectedJobTitle, setSelectedJobTitle] = useState(jobs[0]?.title || 'New Contract');
  const [inviteMessage, setInviteMessage] = useState(
    'We reviewed your engineering profile and would like to invite you to discuss our upcoming milestone deliverables.'
  );

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  const locations = useMemo(() => Array.from(new Set(freelancers.map((f) => f.location))), [freelancers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return freelancers
      .filter((f) => {
        const matchesQ =
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.skills.some((s) => s.toLowerCase().includes(q));

        const matchesSkill =
          skillFilter === 'ALL' || f.skills.some((s) => s.toLowerCase() === skillFilter.toLowerCase());

        const matchesCat =
          categoryFilter === 'ALL' ||
          f.title.toLowerCase().includes(categoryFilter.toLowerCase().split(' ')[0]) ||
          f.bio.toLowerCase().includes(categoryFilter.toLowerCase().split(' ')[0]);

        const matchesExp =
          experienceFilter === 'ALL' ||
          (experienceFilter === '3' && f.experienceYears >= 3) ||
          (experienceFilter === '5' && f.experienceYears >= 5) ||
          (experienceFilter === '8' && f.experienceYears >= 8);

        const matchesRate =
          rateFilter === 'ALL' ||
          (rateFilter === 'UNDER_75' && f.rate < 75) ||
          (rateFilter === '75_100' && f.rate >= 75 && f.rate <= 100) ||
          (rateFilter === 'OVER_100' && f.rate > 100);

        const matchesRating =
          ratingFilter === 'ALL' ||
          (ratingFilter === '4.5' && f.rating >= 4.5) ||
          (ratingFilter === '4.8' && f.rating >= 4.8) ||
          (ratingFilter === '4.95' && f.rating >= 4.95);

        const matchesLocation = locationFilter === 'ALL' || f.location === locationFilter;
        const matchesAvail = availabilityFilter === 'ALL' || f.availability === availabilityFilter;
        const matchesCompleted =
          projectsFilter === 'ALL' ||
          (projectsFilter === '10+' && f.reviewsCount >= 10) ||
          (projectsFilter === '25+' && f.reviewsCount >= 25);

        return (
          matchesQ &&
          matchesSkill &&
          matchesCat &&
          matchesExp &&
          matchesRate &&
          matchesRating &&
          matchesLocation &&
          matchesAvail &&
          matchesCompleted
        );
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
        if (sortBy === 'price') return a.rate - b.rate;
        return b.matchScore - a.matchScore;
      });
  }, [
    freelancers,
    query,
    skillFilter,
    categoryFilter,
    experienceFilter,
    rateFilter,
    ratingFilter,
    locationFilter,
    availabilityFilter,
    projectsFilter,
    sortBy,
  ]);

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) {
        toast.info('Compare Limit', 'Select up to 4 candidates at a time for side-by-side comparison.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const resetAll = () => {
    setQuery('');
    setSkillFilter('ALL');
    setCategoryFilter('ALL');
    setExperienceFilter('ALL');
    setRateFilter('ALL');
    setRatingFilter('ALL');
    setLocationFilter('ALL');
    setAvailabilityFilter('ALL');
    setProjectsFilter('ALL');
  };

  const activeCount = [
    skillFilter !== 'ALL',
    categoryFilter !== 'ALL',
    experienceFilter !== 'ALL',
    rateFilter !== 'ALL',
    ratingFilter !== 'ALL',
    locationFilter !== 'ALL',
    availabilityFilter !== 'ALL',
    projectsFilter !== 'ALL',
    query.trim().length > 0,
  ].filter(Boolean).length;

  const filterGroups: FilterGroup[] = [
    {
      id: 'cl-cat',
      label: 'Category',
      value: categoryFilter,
      onChange: setCategoryFilter,
      options: [{ label: 'All Categories', value: 'ALL' }, ...categoriesList.map((c) => ({ label: c.name, value: c.name }))],
    },
    {
      id: 'cl-skill',
      label: 'Primary Skill',
      value: skillFilter,
      onChange: setSkillFilter,
      options: [{ label: 'All Skills', value: 'ALL' }, ...skillsList.map((s) => ({ label: s.name, value: s.name }))],
    },
    {
      id: 'cl-exp',
      label: 'Experience',
      value: experienceFilter,
      onChange: setExperienceFilter,
      options: [
        { label: 'Any Experience', value: 'ALL' },
        { label: '3+ Years', value: '3' },
        { label: '5+ Years', value: '5' },
        { label: '8+ Years', value: '8' },
      ],
    },
    {
      id: 'cl-rate',
      label: 'Hourly Rate',
      value: rateFilter,
      onChange: setRateFilter,
      options: [
        { label: 'Any Rate', value: 'ALL' },
        { label: 'Under $75 / hr', value: 'UNDER_75' },
        { label: '$75 – $100 / hr', value: '75_100' },
        { label: '$100+ / hr', value: 'OVER_100' },
      ],
    },
    {
      id: 'cl-rating',
      label: 'Minimum Rating',
      value: ratingFilter,
      onChange: setRatingFilter,
      options: [
        { label: 'All Ratings', value: 'ALL' },
        { label: '4.5+ Stars', value: '4.5' },
        { label: '4.8+ Stars', value: '4.8' },
        { label: '4.95+ Stars', value: '4.95' },
      ],
    },
    {
      id: 'cl-loc',
      label: 'Location',
      value: locationFilter,
      onChange: setLocationFilter,
      options: [{ label: 'All Locations', value: 'ALL' }, ...locations.map((l) => ({ label: l, value: l }))],
    },
    {
      id: 'cl-avail',
      label: 'Availability',
      value: availabilityFilter,
      onChange: setAvailabilityFilter,
      options: [
        { label: 'Any Availability', value: 'ALL' },
        { label: 'Available Now', value: 'AVAILABLE' },
        { label: 'Limited Hours', value: 'BUSY' },
      ],
    },
    {
      id: 'cl-completed',
      label: 'Completed Projects',
      value: projectsFilter,
      onChange: setProjectsFilter,
      options: [
        { label: 'Any History', value: 'ALL' },
        { label: '10+ Completed Contracts', value: '10+' },
        { label: '25+ Completed Contracts', value: '25+' },
      ],
    },
  ];

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Find Vetted Freelancers
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter specialists by skill, experience, rating, location, and select up to 4 to compare side by side.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/client/ai/talent-matching">
              <Button variant="secondary" size="sm">
                <Sparkles className="w-3.5 h-3.5" /> AI Talent Matcher
              </Button>
            </Link>
            <Link to={`/client/freelancers/compare${compareIds.length ? `?ids=${compareIds.join(',')}` : ''}`}>
              <Button variant={compareIds.length >= 2 ? 'primary' : 'outline'} size="sm">
                <GitCompare className="w-3.5 h-3.5" /> Compare ({compareIds.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by freelancer name, headline, or skill..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </div>
          <select
            aria-label="Sort freelancers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="relevant">Sort: Most Relevant (AI Match)</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="experience">Sort: Most Experienced</option>
            <option value="price">Sort: Lowest Hourly Rate</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3">
            <FilterSidebar title="8 Talent Filters" groups={filterGroups} activeCount={activeCount} onReset={resetAll} />
          </aside>

          <section className="lg:col-span-9">
            {filtered.length === 0 ? (
              <EmptyState
                icon={<Users className="w-6 h-6" />}
                title="No matching specialists"
                description="Broaden your filters or adjust minimum rating/hourly rate ranges."
                actionLabel="Reset All Filters"
                onAction={resetAll}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.map((f) => {
                  const isSaved = savedFreelancerIds.includes(f.id);
                  const isCompared = compareIds.includes(f.id);

                  return (
                    <Card key={f.id} hoverEffect className="p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              name={f.name}
                              size="lg"
                              status={f.availability === 'AVAILABLE' ? 'online' : 'busy'}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Link
                                  to={`/client/freelancers/${f.id}`}
                                  className="text-base font-extrabold text-slate-900 dark:text-white hover:text-brand-500 truncate"
                                >
                                  {f.name}
                                </Link>
                                {f.verified && (
                                  <Badge variant="success" size="sm">
                                    <ShieldCheck className="w-3 h-3" />
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 truncate">
                                {f.title}
                              </p>
                              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <MapPin className="w-3 h-3" /> {f.location} · {f.experienceYears} yrs
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleCompare(f.id)}
                              title="Select for comparison"
                              className={`p-2 rounded-xl border text-xs font-bold transition-colors ${
                                isCompared
                                  ? 'border-accent-500 bg-accent-50 dark:bg-accent-950/50 text-accent-600'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-accent-500'
                              }`}
                            >
                              {isCompared ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSavedFreelancer(f.id)}
                              aria-label="Save freelancer"
                              className={`p-2 rounded-xl border transition-colors ${
                                isSaved
                                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/50 text-brand-600'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-brand-500'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{f.bio}</p>

                        <div className="flex flex-wrap gap-1.5">
                          {f.skills.slice(0, 5).map((s) => (
                            <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-slate-900 dark:text-white">{f.rateLabel}</span>
                          <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-500" /> {f.rating.toFixed(2)} ({f.reviewsCount})
                          </span>
                          <Badge variant="primary" size="sm">{f.matchScore}% Match</Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <Link to={`/client/freelancers/${f.id}`}>
                            <Button variant="outline" size="sm" className="w-full">Profile</Button>
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => navigate('/client/messages')}>
                            <MessageSquare className="w-3.5 h-3.5" /> Chat
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => setHireTarget(f)}>
                            Hire
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <Modal
        isOpen={Boolean(hireTarget)}
        onClose={() => setHireTarget(null)}
        title={`Hire ${hireTarget?.name || ''}`}
        description="Select a project scope to send an official milestone contract invitation."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!hireTarget) return;
            inviteFreelancer(hireTarget.id, selectedJobTitle, inviteMessage);
            setHireTarget(null);
          }}
          className="space-y-4"
        >
          <select
            value={selectedJobTitle}
            onChange={(e) => setSelectedJobTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.title}>
                {j.title} ({j.budget})
              </option>
            ))}
          </select>
          <textarea
            rows={4}
            value={inviteMessage}
            onChange={(e) => setInviteMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setHireTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary">
              <Send className="w-3.5 h-3.5" /> Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
