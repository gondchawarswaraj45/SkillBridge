import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface FeatureCategory {
  id: string;
  title: string;
  tagline: string;
  icon: React.ReactNode;
  route: string;
  routeLabel: string;
  capabilities: string[];
}

const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'project-mgmt',
    title: 'Project Management',
    tagline: 'Structured milestones, drag-and-drop Kanban boards, deliverables & revisions.',
    icon: <Briefcase className="w-5 h-5 text-brand-500" />,
    route: '/projects',
    routeLabel: 'Browse Live Projects',
    capabilities: [
      '7-step AI-assisted project publishing wizard',
      '4-column Kanban sprint board (Todo, In Progress, Review, Done)',
      'Milestone lifecycle enforcement with revision tracking & file vaults',
    ],
  },
  {
    id: 'freelancer-mgmt',
    title: 'Freelancer Management',
    tagline: '10-step verified onboarding, portfolio showcase, resume analysis & earnings wallet.',
    icon: <Users className="w-5 h-5 text-indigo-500" />,
    route: '/freelancers',
    routeLabel: 'Explore Freelancers',
    capabilities: [
      'Guided profile onboarding with resume AI parser & GitHub sync',
      'Proposal coach, draft saving, and real-time shortlist tracking',
      'Dedicated earnings ledger, invoice receipts, and payout requests',
    ],
  },
  {
    id: 'client-mgmt',
    title: 'Client Management',
    tagline: 'Company verification, side-by-side freelancer comparison & instant contract creation.',
    icon: <Building2 className="w-5 h-5 text-accent-500" />,
    route: '/register?role=client',
    routeLabel: 'Create Client Account',
    capabilities: [
      '5-step company hiring preferences & verified client badges',
      'Side-by-side candidate comparison matrix (skills, rates, ratings)',
      'Saved freelancers shortlist and one-click milestone escrow funding',
    ],
  },
  {
    id: 'ai-integration',
    title: 'AI Integration',
    tagline: '11 purpose-built AI modules accelerating scoping, vetting, and delivery.',
    icon: <Cpu className="w-5 h-5 text-emerald-500" />,
    route: '/ai-features',
    routeLabel: 'Inspect 11 AI Tools',
    capabilities: [
      'Resume Analyzer, Proposal Assistant & Career Coach',
      'Smart Talent Matching, Budget & Timeline Estimators',
      'Automated Scam Detection & Meeting Minutes extraction',
    ],
  },
  {
    id: 'communication',
    title: 'Communication',
    tagline: 'Unified chat threads, file sharing, video meetings, and interactive scheduling.',
    icon: <MessageSquare className="w-5 h-5 text-blue-500" />,
    route: '/how-it-works',
    routeLabel: 'See Collaboration Flow',
    capabilities: [
      'Project-scoped conversations with attachments & search',
      'Built-in video meeting rooms with agenda & AI summaries',
      'Calendar milestones & instant multi-channel notifications',
    ],
  },
  {
    id: 'payments',
    title: 'Payments & Escrow',
    tagline: 'Milestone escrow locks, transparent fee breakdowns, and multi-method withdrawals.',
    icon: <CreditCard className="w-5 h-5 text-amber-500" />,
    route: '/pricing',
    routeLabel: 'View Fee Transparency',
    capabilities: [
      'Escrow custody per milestone before work starts',
      'Automated release upon client deliverable approval',
      'Complete downloadable transaction receipts and invoices',
    ],
  },
  {
    id: 'security',
    title: 'Security & Governance',
    tagline: 'RBAC isolation, OTP verification, audit logs, and Admin moderation console.',
    icon: <ShieldCheck className="w-5 h-5 text-rose-500" />,
    route: '/security',
    routeLabel: 'Read Security Architecture',
    capabilities: [
      'Strict role isolation across Public, Client, Freelancer & Admin portals',
      'Real-time scam and off-platform solicitation risk scoring',
      'Full dispute arbitration workflow and immutable audit trails',
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics & Insights',
    tagline: 'Interactive charts for earnings, spend trends, category growth & platform KPIs.',
    icon: <BarChart3 className="w-5 h-5 text-purple-500" />,
    route: '/about',
    routeLabel: 'Learn About Platform',
    capabilities: [
      'Freelancer earnings growth and proposal win-rate tracking',
      'Client budget burn vs milestone completion visibility',
      'Admin platform GMV, active contracts, and anomaly metrics',
    ],
  },
];

export const FeaturesPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(FEATURE_CATEGORIES[0].id);
  const activeFeature = FEATURE_CATEGORIES.find((f) => f.id === selectedId) || FEATURE_CATEGORIES[0];

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <BackButton />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="primary" size="md">Complete Capability Architecture</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            SkillBridge Platform Features
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Select any of the 8 core platform modules below to inspect its workflow capabilities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {FEATURE_CATEGORIES.map((feat) => {
              const active = feat.id === selectedId;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => setSelectedId(feat.id)}
                  className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                    active
                      ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/40 shadow-soft-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0">
                    {feat.icon}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">{feat.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{feat.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <Card className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {activeFeature.icon}
                </div>
                <div>
                  <Badge variant="primary" size="sm">Module Specification</Badge>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {activeFeature.title}
                  </h2>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeFeature.tagline}
              </p>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Included Workflows &amp; Safeguards
                </h3>
                {activeFeature.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={activeFeature.route}>
                  <Button variant="primary">
                    {activeFeature.routeLabel} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline">Create Free Account</Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
