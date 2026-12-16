import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Send, Sparkles, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { FreelancerCard } from '@/components/marketplace/FreelancerCard';
import { FilterSidebar, FilterGroup } from '@/components/marketplace/FilterSidebar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useApp, FreelancerDirectoryItem } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const FindFreelancersPage: React.FC = () => {
  const { freelancers, jobs, inviteFreelancer, isAuthenticated, currentUser } = useApp();
  const { categoriesList, savedFreelancerIds, toggleSavedFreelancer } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [rateFilter, setRateFilter] = useState('ALL');
  const [experienceFilter, setExperienceFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [locationFilter, setLocationFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'rating' | 'rate-asc' | 'experience' | 'match'>('rating');

  const [inviteTarget, setInviteTarget] = useState<FreelancerDirectoryItem | null>(null);
  const [selectedJobTitle, setSelectedJobTitle] = useState(jobs[0]?.title || 'New Contract');
  const [inviteNote, setInviteNote] = useState(
    'We reviewed your portfolio on SkillBridge and would love to discuss our upcoming milestone sprint.'
  );

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(freelancers.map((f) => f.location))),
    [freelancers]
  );

  const filteredFreelancers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return freelancers
      .filter((f) => {
        const matchesQuery =
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.skills.some((s) => s.toLowerCase().includes(q));

        const matchesCategory =
          categoryFilter === 'ALL' ||
          f.title.toLowerCase().includes(categoryFilter.toLowerCase().split(' ')[0]) ||
          f.skills.some((s) =>
            categoryFilter === 'Web Development'
              ? ['React', 'TypeScript', 'Spring Boot', 'Java', 'Node.js'].includes(s)
              : categoryFilter === 'Mobile Development'
              ? ['React Native', 'iOS', 'Android', 'Flutter'].includes(s)
              : categoryFilter === 'AI & Machine Learning'
              ? ['Python', 'TensorFlow', 'LLM', 'MLOps', 'AI'].some((k) => s.includes(k))
              : categoryFilter === 'UI/UX Design'
              ? ['Figma', 'UI', 'UX', 'Design'].some((k) => s.includes(k))
              : true
          );

        const matchesRate =
          rateFilter === 'ALL' ||
          (rateFilter === 'UNDER_75' && f.rate < 75) ||
          (rateFilter === '75_100' && f.rate >= 75 && f.rate <= 100) ||
          (rateFilter === 'OVER_100' && f.rate > 100);

        const matchesExp =
          experienceFilter === 'ALL' ||
          (experienceFilter === '3' && f.experienceYears >= 3) ||
          (experienceFilter === '5' && f.experienceYears >= 5) ||
          (experienceFilter === '8' && f.experienceYears >= 8);

        const matchesRating =
          ratingFilter === 'ALL' ||
          (ratingFilter === '4.5' && f.rating >= 4.5) ||
          (ratingFilter === '4.8' && f.rating >= 4.8) ||
          (ratingFilter === '4.95' && f.rating >= 4.95);

        const matchesAvailability =
          availabilityFilter === 'ALL' || f.availability === availabilityFilter;

        const matchesLocation = locationFilter === 'ALL' || f.location === locationFilter;

        return (
          matchesQuery &&
          matchesCategory &&
          matchesRate &&
          matchesExp &&
          matchesRating &&
          matchesAvailability &&
          matchesLocation
        );
      })
      .sort((a, b) => {
        if (sortBy === 'rate-asc') return a.rate - b.rate;
        if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
        if (sortBy === 'match') return b.matchScore - a.matchScore;
        return b.rating - a.rating;
      });
  }, [
    freelancers,
    searchQuery,
    categoryFilter,
    rateFilter,
    experienceFilter,
    ratingFilter,
    availabilityFilter,
    locationFilter,
    sortBy,
  ]);

  const activeFilterCount = [
    categoryFilter !== 'ALL',
    rateFilter !== 'ALL',
    experienceFilter !== 'ALL',
    ratingFilter !== 'ALL',
    availabilityFilter !== 'ALL',
    locationFilter !== 'ALL',
    searchQuery.trim().length > 0,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setRateFilter('ALL');
    setExperienceFilter('ALL');
    setRatingFilter('ALL');
    setAvailabilityFilter('ALL');
    setLocationFilter('ALL');
    setSearchParams({});
  };

  const filterGroups: FilterGroup[] = [
    {
      id: 'category',
      label: 'Category',
      value: categoryFilter,
      onChange: setCategoryFilter,
      options: [
        { label: 'All Categories', value: 'ALL' },
        ...categoriesList.map((c) => ({ label: c.name, value: c.name })),
      ],
    },
    {
      id: 'rate',
      label: 'Hourly Rate',
      value: rateFilter,
      onChange: setRateFilter,
      options: [
        { label: 'Any Hourly Rate', value: 'ALL' },
        { label: 'Under $75 / hr', value: 'UNDER_75' },
        { label: '$75 – $100 / hr', value: '75_100' },
        { label: '$100+ / hr', value: 'OVER_100' },
      ],
    },
    {
      id: 'experience',
      label: 'Experience Level',
      value: experienceFilter,
      onChange: setExperienceFilter,
      options: [
        { label: 'Any Experience', value: 'ALL' },
        { label: '3+ Years', value: '3' },
        { label: '5+ Years', value: '5' },
        { label: '8+ Years (Principal)', value: '8' },
      ],
    },
    {
      id: 'rating',
      label: 'Minimum Rating',
      value: ratingFilter,
      onChange: setRatingFilter,
      options: [
        { label: 'All Ratings', value: 'ALL' },
        { label: '4.5+ Stars', value: '4.5' },
        { label: '4.8+ Stars', value: '4.8' },
        { label: '4.95+ Top Rated', value: '4.95' },
      ],
    },
    {
      id: 'availability',
      label: 'Availability',
      value: availabilityFilter,
      onChange: setAvailabilityFilter,
      options: [
        { label: 'All Availability', value: 'ALL' },
        { label: 'Available Now', value: 'AVAILABLE' },
        { label: 'Limited Capacity', value: 'BUSY' },
      ],
    },
    {
      id: 'location',
      label: 'Location',
      value: locationFilter,
      onChange: setLocationFilter,
      options: [
        { label: 'All Locations', value: 'ALL' },
        ...uniqueLocations.map((loc) => ({ label: loc, value: loc })),
      ],
    },
  ];

  const handleGuardedSave = (id: number) => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Please sign in to bookmark freelancers.');
      navigate('/login');
      return;
    }
    toggleSavedFreelancer(id);
  };

  const handleHireClick = (freelancer: FreelancerDirectoryItem) => {
    if (!isAuthenticated) {
      toast.info('Client Account Required', 'Please log in or create a Client account to hire freelancers.');
      navigate('/login');
      return;
    }
    if (currentUser.role === 'FREELANCER') {
      toast.info('Client Role Required', 'Switch to a Client role in the dashboard to send hiring invitations.');
      return;
    }
    setInviteTarget(freelancer);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget) return;
    inviteFreelancer(inviteTarget.id, selectedJobTitle, inviteNote);
    setInviteTarget(null);
  };

  return (
    <PublicLayout>
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <BackButton />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <Badge variant="secondary" size="md">
                <Sparkles className="w-3.5 h-3.5 mr-1" /> AI-Vetted Talent Directory
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Find Vetted Freelancers
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Search verified engineers, AI specialists, and designers ranked by delivery rating and rate transparency.
              </p>
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Showing {filteredFreelancers.length} of {freelancers.length} vetted specialists
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by freelancer name, role title, or skill (e.g. React, Spring Boot)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <select
              aria-label="Sort freelancers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="rating">Sort: Highest Rating</option>
              <option value="rate-asc">Sort: Lowest Hourly Rate</option>
              <option value="experience">Sort: Most Experience</option>
              <option value="match">Sort: Highest AI Match</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3">
            <FilterSidebar
              title="Talent Filters"
              groups={filterGroups}
              activeCount={activeFilterCount}
              onReset={resetFilters}
            />
          </aside>

          <section className="lg:col-span-9">
            {filteredFreelancers.length === 0 ? (
              <EmptyState
                icon={<Users className="w-6 h-6" />}
                title="No matching freelancers found"
                description="Try broadening your hourly rate, rating threshold, or clearing active filters."
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredFreelancers.map((freelancer) => (
                  <FreelancerCard
                    key={freelancer.id}
                    freelancer={freelancer}
                    isSaved={savedFreelancerIds.includes(freelancer.id)}
                    onToggleSave={handleGuardedSave}
                    onHire={handleHireClick}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <Modal
        isOpen={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        title={`Invite ${inviteTarget?.name || ''} to Project`}
        description="Send a structured hiring invitation backed by milestone escrow."
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Select Project Brief
            </label>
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
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Message &amp; Scope Note
            </label>
            <textarea
              rows={4}
              value={inviteNote}
              onChange={(e) => setInviteNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setInviteTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">
              <Send className="w-3.5 h-3.5" /> Send Hiring Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
};
