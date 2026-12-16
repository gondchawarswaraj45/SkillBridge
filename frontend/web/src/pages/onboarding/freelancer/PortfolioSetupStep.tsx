import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ExternalLink, FolderGit2, Github, Plus, Trash2 } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts, PortfolioDraftItem } from '@/pages/onboarding/onboardingDrafts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/context/ToastContext';

export const PortfolioSetupStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('React, TypeScript, Spring Boot');
  const [imageName, setImageName] = useState('dashboard-preview.png');
  const [githubUrl, setGithubUrl] = useState('https://github.com/skillbridge/project-demo');
  const [liveUrl, setLiveUrl] = useState('https://demo.skillbridge.dev');
  const [contribution, setContribution] = useState('Full stack architecture, REST APIs, and responsive UI');

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newItem: PortfolioDraftItem = {
      id: `pf-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      technologies: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: imageName.trim(),
      githubUrl: githubUrl.trim(),
      liveUrl: liveUrl.trim(),
      contribution: contribution.trim(),
    };

    updateFreelancerDraft({
      portfolioItems: [newItem, ...freelancerDraft.portfolioItems],
    });
    setTitle('');
    setDescription('');
    toast.success('Portfolio Project Added', `"${newItem.title}" saved to your onboarding draft.`);
  };

  const handleImportGithub = () => {
    const imported: PortfolioDraftItem[] = [
      {
        id: `gh-${Date.now()}-1`,
        title: 'Realtime Escrow Ledger Service',
        description: 'Event-driven Spring Boot microservice tracking funded milestone locks and audit trails.',
        technologies: ['Java 17', 'Spring Boot', 'MySQL', 'Docker'],
        githubUrl: 'https://github.com/swaraj/escrow-ledger',
        liveUrl: 'https://escrow-demo.skillbridge.dev',
        contribution: 'Author & Maintainer — API Design & SQL Migrations',
      },
      {
        id: `gh-${Date.now()}-2`,
        title: 'Kanban Workspace UI Kit',
        description: 'Accessible React 18 + Tailwind CSS drag-and-drop sprint workspace with dark/light parity.',
        technologies: ['React 18', 'TypeScript', 'Tailwind CSS'],
        githubUrl: 'https://github.com/swaraj/kanban-ui',
        liveUrl: 'https://kanban-ui.skillbridge.dev',
        contribution: 'Frontend Architecture & Design Tokens',
      },
    ];

    updateFreelancerDraft({
      portfolioItems: [...imported, ...freelancerDraft.portfolioItems],
    });
    toast.success('GitHub Repositories Imported', 'Imported 2 featured projects from GitHub.');
  };

  const removeItem = (id: string) => {
    updateFreelancerDraft({
      portfolioItems: freelancerDraft.portfolioItems.filter((item) => item.id !== id),
    });
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={7}
      title="Portfolio Setup"
      subtitle="Showcase live projects, GitHub links, tech stacks, screenshots, and your specific contributions."
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 text-xs">
            <Github className="w-5 h-5 text-slate-900 dark:text-white" />
            <div>
              <p className="font-extrabold text-slate-900 dark:text-white">Import Repositories Directly</p>
              <p className="text-slate-500 dark:text-slate-400">Pull your pinned engineering case studies in one click.</p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleImportGithub}>
            <Github className="w-3.5 h-3.5" /> Import GitHub Projects
          </Button>
        </div>

        <form onSubmit={handleAddProject} className="space-y-4 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-500" /> Add Portfolio Case Study
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Project Title"
              placeholder="e.g. Multi-Tenant FinTech Dashboard"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Input
              label="Technologies (comma separated)"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              required
            />
            <Input
              label="GitHub Repository URL"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
            />
            <Input
              label="Live Project URL"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
            />
            <Input
              label="Your Contribution"
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              required
            />
            <Input
              label="Project Screenshot / Media Asset"
              value={imageName}
              onChange={(e) => setImageName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Project Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the engineering challenge, architecture choices, and delivered outcomes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="secondary" size="sm">
              <Plus className="w-3.5 h-3.5" /> Add Project
            </Button>
          </div>
        </form>

        {/* Saved Portfolio Items */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-accent-500" />
            Added Portfolio Projects ({freelancerDraft.portfolioItems.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {freelancerDraft.portfolioItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove project"
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.description}</p>
                <p className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                  Contribution: {item.contribution}
                </p>
                <div className="flex flex-wrap gap-1">
                  {item.technologies.map((tech) => (
                    <Badge key={tech} variant="neutral" size="sm">
                      {tech}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-3 text-[11px] font-bold pt-1">
                  {item.githubUrl && (
                    <a href={item.githubUrl} target="_blank" rel="noreferrer" className="text-brand-500 hover:underline inline-flex items-center gap-1">
                      GitHub <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {item.liveUrl && (
                    <a href={item.liveUrl} target="_blank" rel="noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1">
                      Live Demo <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/resume')}>
            Back
          </Button>
          <Button type="button" size="lg" onClick={() => navigate('/freelancer/onboarding/integrations')}>
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
