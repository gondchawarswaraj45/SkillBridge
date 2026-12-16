import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, FolderKanban, Search } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import { FreelancerCard } from '@/components/marketplace/FreelancerCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const CategoriesPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const { jobs, freelancers } = useApp();
  const { categoriesList, savedProjectIds, toggleSavedProject, savedFreelancerIds, toggleSavedFreelancer } =
    usePlatform();

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'projects' | 'freelancers'>('projects');

  const selectedCategory = categoryId
    ? categoriesList.find((c) => c.slug === categoryId || c.id === categoryId)
    : null;

  if (selectedCategory) {
    const keyword = selectedCategory.name.toLowerCase().split(' ')[0];
    const matchingProjects = jobs.filter(
      (j) =>
        j.category.toLowerCase() === selectedCategory.name.toLowerCase() ||
        j.title.toLowerCase().includes(keyword) ||
        j.skills.some((s) => s.toLowerCase().includes(keyword))
    );
    const matchingFreelancers = freelancers.filter(
      (f) =>
        f.title.toLowerCase().includes(keyword) ||
        f.bio.toLowerCase().includes(keyword) ||
        f.skills.some((s) => s.toLowerCase().includes(keyword))
    );

    return (
      <PublicLayout>
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <BackButton />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="space-y-2">
              <Badge variant="primary" size="md">Category Directory</Badge>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                {selectedCategory.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {selectedCategory.projectsCount} total active briefs · {selectedCategory.freelancersCount} verified specialists
              </p>
            </div>
            <Link to="/categories" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
              ← View All 10 Categories
            </Link>
          </div>

          <Tabs
            activeId={tab}
            onChange={(id) => setTab(id as 'projects' | 'freelancers')}
            items={[
              { id: 'projects', label: 'Category Projects', count: matchingProjects.length },
              { id: 'freelancers', label: 'Relevant Freelancers', count: matchingFreelancers.length },
            ]}
          />

          {tab === 'projects' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {matchingProjects.length === 0 ? (
                <div className="lg:col-span-2">
                  <EmptyState
                    title={`No direct sample briefs seeded under ${selectedCategory.name} yet`}
                    description="Clients can post new projects in this category from the 7-step Post Project wizard."
                  />
                </div>
              ) : (
                matchingProjects.map((job) => (
                  <ProjectCard
                    key={job.id}
                    job={job}
                    isSaved={savedProjectIds.includes(job.id)}
                    onToggleSave={toggleSavedProject}
                  />
                ))
              )}
            </div>
          )}

          {tab === 'freelancers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingFreelancers.length === 0 ? (
                <div className="lg:col-span-3">
                  <EmptyState
                    title={`Explore all specialists for ${selectedCategory.name}`}
                    description="Broaden your filter in Find Freelancers to view related multidisciplinary engineers."
                  />
                </div>
              ) : (
                matchingFreelancers.map((freelancer) => (
                  <FreelancerCard
                    key={freelancer.id}
                    freelancer={freelancer}
                    isSaved={savedFreelancerIds.includes(freelancer.id)}
                    onToggleSave={toggleSavedFreelancer}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </PublicLayout>
    );
  }

  const filteredCats = categoriesList.filter(
    (c) => c.active && c.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <BackButton />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="primary" size="md">All Marketplace Domains</Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Browse Categories
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Select a specialization to explore live projects and verified domain experts.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter categories..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCats.map((cat) => (
            <Link key={cat.id} to={`/categories/${cat.slug}`}>
              <Card hoverEffect className="p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center shrink-0">
                    <FolderKanban className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{cat.name}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {cat.projectsCount} projects · {cat.freelancersCount} freelancers
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};
