import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Search } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ProposalCard } from '@/components/marketplace/ProposalCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tabs } from '@/components/ui/Tabs';
import { useApp } from '@/context/AppContext';

type ClientPropTab = 'ALL' | 'SUBMITTED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export const ClientAllProposalsPage: React.FC = () => {
  const { proposals, jobs, freelancers, updateProposalStatus } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ClientPropTab>('ALL');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [searchFreelancer, setSearchFreelancer] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [minRating, setMinRating] = useState('ALL');

  const filtered = useMemo(() => {
    const q = searchFreelancer.trim().toLowerCase();

    return proposals.filter((p) => {
      if (tab !== 'ALL' && p.status !== tab) return false;
      if (projectFilter !== 'ALL' && String(p.jobId) !== projectFilter) return false;
      if (q && !p.freelancerName.toLowerCase().includes(q) && !p.jobTitle.toLowerCase().includes(q)) {
        return false;
      }
      if (budgetFilter === 'UNDER_4000' && p.proposedBudget >= 4000) return false;
      if (budgetFilter === 'OVER_4000' && p.proposedBudget < 4000) return false;

      const talent = freelancers.find((f) => f.name.toLowerCase() === p.freelancerName.toLowerCase());
      if (minRating === '4.8' && talent && talent.rating < 4.8) return false;
      if (skillFilter !== 'ALL' && talent && !talent.skills.includes(skillFilter)) return false;

      return true;
    });
  }, [proposals, tab, projectFilter, searchFreelancer, budgetFilter, skillFilter, minRating, freelancers]);

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Received Proposals
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Review bids across all active project listings, shortlist top applicants, and initiate escrow contracts.
          </p>
        </div>

        <Tabs
          activeId={tab}
          onChange={(id) => setTab(id as ClientPropTab)}
          items={[
            { id: 'ALL', label: 'All', count: proposals.length },
            { id: 'SUBMITTED', label: 'Pending', count: proposals.filter((p) => p.status === 'SUBMITTED').length },
            { id: 'SHORTLISTED', label: 'Shortlisted', count: proposals.filter((p) => p.status === 'SHORTLISTED').length },
            { id: 'ACCEPTED', label: 'Accepted', count: proposals.filter((p) => p.status === 'ACCEPTED').length },
            { id: 'REJECTED', label: 'Rejected', count: proposals.filter((p) => p.status === 'REJECTED').length },
            { id: 'WITHDRAWN', label: 'Withdrawn', count: proposals.filter((p) => p.status === 'WITHDRAWN').length },
          ]}
        />

        {/* Multi-Filter Bar (Project, Freelancer, Budget, Rating, Skills) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search freelancer..."
              value={searchFreelancer}
              onChange={(e) => setSearchFreelancer(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Projects</option>
            {jobs.map((j) => (
              <option key={j.id} value={String(j.id)}>{j.title}</option>
            ))}
          </select>

          <select
            aria-label="Filter by budget"
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">Any Bid Amount</option>
            <option value="UNDER_4000">Under $4,000</option>
            <option value="OVER_4000">$4,000+</option>
          </select>

          <select
            aria-label="Filter by rating"
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">Any Rating</option>
            <option value="4.8">4.8+ Stars</option>
          </select>

          <select
            aria-label="Filter by skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Skills</option>
            <option value="React">React</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Java">Java</option>
            <option value="Spring Boot">Spring Boot</option>
            <option value="Python">Python</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No proposals match current filters"
            description="Adjust tabs or clear search filters to review incoming applications."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((p) => (
              <ProposalCard
                key={p.id}
                proposal={p}
                viewer="client"
                onShortlist={(id) => updateProposalStatus(id, 'SHORTLISTED')}
                onReject={(id) => updateProposalStatus(id, 'REJECTED')}
                onAccept={(id) => navigate(`/client/hire/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
