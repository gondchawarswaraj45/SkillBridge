import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Briefcase, Search, Sparkles } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import { FilterSidebar, FilterGroup } from '@/components/marketplace/FilterSidebar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useApp, Job } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { proposalSubmitSchema } from '@skillbridge/shared';

export const FindProjectsPage: React.FC = () => {
  const { jobs, submitProposal, isAuthenticated, currentUser } = useApp();
  const { categoriesList, skillsList, savedProjectIds, toggleSavedProject } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [budgetFilter, setBudgetFilter] = useState('ALL');
  const [experienceFilter, setExperienceFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [deadlineFilter, setDeadlineFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'budget' | 'popularity' | 'match'>('latest');

  // Proposal Modal State
  const [activeJobForProposal, setActiveJobForProposal] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedBudget, setProposedBudget] = useState('4500');
  const [duration, setDuration] = useState('1-3 months');
  const [proposalError, setProposalError] = useState('');

  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setSearchQuery(q);
    if (cat) setCategoryFilter(cat);
  }, [searchParams]);

  const extractBudgetNum = (budgetStr: string) => {
    const matches = budgetStr.replace(/,/g, '').match(/\d+/g);
    return matches ? Number(matches[matches.length - 1]) : 0;
  };

  const extractProposalNum = (proposalsStr: string) => {
    const match = proposalsStr.match(/\d+/);
    return match ? Number(match[0]) : 0;
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return jobs
      .filter((job) => {
        const matchesQuery =
          !q ||
          job.title.toLowerCase().includes(q) ||
          job.description.toLowerCase().includes(q) ||
          job.skills.some((s) => s.toLowerCase().includes(q));

        const matchesCategory = categoryFilter === 'ALL' || job.category === categoryFilter;
        const matchesSkill =
          skillFilter === 'ALL' ||
          job.skills.some((s) => s.toLowerCase() === skillFilter.toLowerCase());

        const budgetVal = extractBudgetNum(job.budget);
        const matchesBudget =
          budgetFilter === 'ALL' ||
          (budgetFilter === 'UNDER_3000' && budgetVal < 3000) ||
          (budgetFilter === '3000_6000' && budgetVal >= 3000 && budgetVal <= 6000) ||
          (budgetFilter === 'OVER_6000' && budgetVal > 6000);

        const matchesExperience =
          experienceFilter === 'ALL' ||
          job.experience.toLowerCase() === experienceFilter.toLowerCase();

        const matchesType =
          typeFilter === 'ALL' ||
          (typeFilter === 'FIXED' && job.type.toLowerCase().includes('fixed')) ||
          (typeFilter === 'HOURLY' && job.type.toLowerCase().includes('hourly'));

        const matchesDeadline =
          deadlineFilter === 'ALL' ||
          (deadlineFilter === 'SHORT' && job.duration.toLowerCase().includes('less')) ||
          (deadlineFilter === 'MEDIUM' && job.duration.includes('1-3')) ||
          (deadlineFilter === 'LONG' && job.duration.includes('3-6'));

        return (
          matchesQuery &&
          matchesCategory &&
          matchesSkill &&
          matchesBudget &&
          matchesExperience &&
          matchesType &&
          matchesDeadline
        );
      })
      .sort((a, b) => {
        if (sortBy === 'budget') return extractBudgetNum(b.budget) - extractBudgetNum(a.budget);
        if (sortBy === 'popularity') return extractProposalNum(b.proposals) - extractProposalNum(a.proposals);
        if (sortBy === 'match') return b.matchScore - a.matchScore;
        return b.id - a.id;
      });
  }, [
    jobs,
    searchQuery,
    categoryFilter,
    skillFilter,
    budgetFilter,
    experienceFilter,
    typeFilter,
    deadlineFilter,
    sortBy,
  ]);

  const activeFilterCount = [
    categoryFilter !== 'ALL',
    skillFilter !== 'ALL',
    budgetFilter !== 'ALL',
    experienceFilter !== 'ALL',
    typeFilter !== 'ALL',
    deadlineFilter !== 'ALL',
    searchQuery.trim().length > 0,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setSkillFilter('ALL');
    setBudgetFilter('ALL');
    setExperienceFilter('ALL');
    setTypeFilter('ALL');
    setDeadlineFilter('ALL');
    setSearchParams({});
  };

  const filterGroups: FilterGroup[] = [
    {
      id: 'proj-category',
      label: 'Category',
      value: categoryFilter,
      onChange: setCategoryFilter,
      options: [
        { label: 'All Categories', value: 'ALL' },
        ...categoriesList.map((c) => ({ label: c.name, value: c.name })),
      ],
    },
    {
      id: 'proj-skill',
      label: 'Required Skill',
      value: skillFilter,
      onChange: setSkillFilter,
      options: [
        { label: 'All Skills', value: 'ALL' },
        ...skillsList.map((s) => ({ label: s.name, value: s.name })),
      ],
    },
    {
      id: 'proj-budget',
      label: 'Budget Range',
      value: budgetFilter,
      onChange: setBudgetFilter,
      options: [
        { label: 'Any Budget', value: 'ALL' },
        { label: 'Under $3,000 / Hourly', value: 'UNDER_3000' },
        { label: '$3,000 – $6,000', value: '3000_6000' },
        { label: '$6,000+', value: 'OVER_6000' },
      ],
    },
    {
      id: 'proj-experience',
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
      id: 'proj-type',
      label: 'Project Type',
      value: typeFilter,
      onChange: setTypeFilter,
      options: [
        { label: 'All Types', value: 'ALL' },
        { label: 'Fixed Price (Escrow)', value: 'FIXED' },
        { label: 'Hourly Contract', value: 'HOURLY' },
      ],
    },
    {
      id: 'proj-deadline',
      label: 'Estimated Duration',
      value: deadlineFilter,
      onChange: setDeadlineFilter,
      options: [
        { label: 'Any Timeline', value: 'ALL' },
        { label: 'Less than 1 month', value: 'SHORT' },
        { label: '1 – 3 months', value: 'MEDIUM' },
        { label: '3 – 6 months', value: 'LONG' },
      ],
    },
  ];

  const handleToggleSave = (jobId: number) => {
    if (!isAuthenticated) {
      toast.info('Login Required', 'Please sign in to save projects.');
      navigate('/login');
      return;
    }
    toggleSavedProject(jobId);
  };

  const handleShare = (job: Job) => {
    const shareUrl = `${window.location.origin}/projects/${job.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    toast.success('Project Link Copied', shareUrl);
  };

  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      toast.info('Freelancer Sign-In Required', 'Log in with a Freelancer account to submit proposals.');
      navigate('/login');
      return;
    }
    if (currentUser.role === 'CLIENT') {
      toast.info('Freelancer Role Required', 'Switch to a Freelancer profile to apply for projects.');
      return;
    }
    setActiveJobForProposal(job);
    setCoverLetter(
      `Hello ${job.client},\n\nI can deliver "${job.title}" using ${job.skills.slice(0, 3).join(', ')} with clear weekly milestones and automated QA coverage.`
    );
    setProposedBudget(String(extractBudgetNum(job.budget) || 4000));
    setDuration(job.duration || '1-3 months');
    setProposalError('');
  };

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJobForProposal) return;

    const validation = proposalSubmitSchema.safeParse({
      jobId: String(activeJobForProposal.id),
      coverLetter,
      proposedBudget: Number(proposedBudget),
      estimatedDays: 30,
    });

    if (!validation.success) {
      setProposalError(validation.error.errors[0]?.message || 'Please check your proposal details.');
      return;
    }

    submitProposal(activeJobForProposal.id, coverLetter, Number(proposedBudget), duration);
    setActiveJobForProposal(null);
  };

  return (
    <PublicLayout>
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <BackButton />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <Badge variant="primary" size="md">
                <Sparkles className="w-3.5 h-3.5 mr-1" /> Open Marketplace Briefs
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Find Projects
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Filter verified client contracts by skill stack, budget band, experience tier, and escrow structure.
              </p>
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Showing {filteredJobs.length} of {jobs.length} projects
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search project titles, deliverables, or required skills..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="latest">Sort: Latest Posted</option>
              <option value="budget">Sort: Highest Budget</option>
              <option value="popularity">Sort: Most Proposals</option>
              <option value="match">Sort: Best AI Match</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3">
            <FilterSidebar
              title="Project Filters"
              groups={filterGroups}
              activeCount={activeFilterCount}
              onReset={resetFilters}
            />
          </aside>

          <section className="lg:col-span-9">
            {filteredJobs.length === 0 ? (
              <EmptyState
                icon={<Briefcase className="w-6 h-6" />}
                title="No matching projects found"
                description="Adjust your category, budget range, or required skill filters to explore more openings."
                actionLabel="Reset Project Filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="space-y-5">
                {filteredJobs.map((job) => (
                  <ProjectCard
                    key={job.id}
                    job={job}
                    isSaved={savedProjectIds.includes(job.id)}
                    onToggleSave={handleToggleSave}
                    onApply={handleApplyClick}
                    onShare={handleShare}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <Modal
        isOpen={Boolean(activeJobForProposal)}
        onClose={() => setActiveJobForProposal(null)}
        title={`Submit Proposal — ${activeJobForProposal?.title || ''}`}
        description="Submit a structured milestone proposal directly to the client."
      >
        <form onSubmit={handleProposalSubmit} className="space-y-4">
          {proposalError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-600 dark:text-rose-400">
              {proposalError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Proposed Budget ($ USD)"
              type="number"
              value={proposedBudget}
              onChange={(e) => setProposedBudget(e.target.value)}
              required
            />
            <Input
              label="Estimated Delivery"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Cover Letter &amp; Milestone Plan
            </label>
            <textarea
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setActiveJobForProposal(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit Proposal</Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
};
