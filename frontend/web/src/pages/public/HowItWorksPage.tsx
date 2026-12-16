import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, Briefcase, Cpu, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Tabs } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const CLIENT_STEPS = [
  'Register Client Account',
  'Create Company Profile & Hiring Preferences',
  'Post Project (AI-Assisted 7-Step Wizard)',
  'Receive Structured Proposals',
  'Compare Freelancers Side-by-Side',
  'Hire Best-Match Freelancer',
  'Create Escrow-Backed Contract',
  'Fund First Milestone Into Escrow',
  'Monitor Project via Kanban & Chat',
  'Approve Submitted Deliverables',
  'Release Milestone Payment',
  'Submit Verified Client Review',
];

const FREELANCER_STEPS = [
  'Register Freelancer Account',
  'Create Personal & Professional Profile',
  'Upload PDF/DOCX Resume',
  'Build Verified Portfolio Case Studies',
  'Run AI Profile & Resume Analysis',
  'Discover AI-Matched Projects',
  'Submit Tailored Milestone Proposal',
  'Client Accepts Proposal',
  'Digital Contract Created',
  'Start Sprint in Shared Workspace',
  'Complete Milestones & Kanban Tasks',
  'Submit Deliverables for Review',
  'Receive Automated Escrow Payout',
  'Earn Verified Rating & Review',
];

const PLATFORM_AI_STEPS = [
  {
    step: '01 · Neural Intake & Scam Screening',
    detail: 'AI evaluates project scopes and user activity in real time to block spam, phishing, and off-platform payment evasion.',
  },
  {
    step: '02 · Explainable Talent-Brief Matching',
    detail: 'Ranks candidates against required stack, availability, rate band, and verified delivery history.',
  },
  {
    step: '03 · Proposal & Budget Guidance',
    detail: 'Coaches freelancers on milestone clarity while forecasting realistic delivery schedules and budgets for clients.',
  },
  {
    step: '04 · Escrow State Machine & Workspace Intelligence',
    detail: 'Enforces PENDING -> FUNDED -> IN_PROGRESS -> SUBMITTED -> APPROVED -> RELEASED transitions alongside meeting summaries.',
  },
];

export const HowItWorksPage: React.FC = () => {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();

  const resolveTab = (raw?: string) => {
    if (raw === 'freelancer') return 'freelancer';
    if (raw === 'ai' || raw === 'platform') return 'ai';
    return 'client';
  };

  const [activeTab, setActiveTab] = useState<'client' | 'freelancer' | 'ai'>(() => resolveTab(tab));

  useEffect(() => {
    setActiveTab(resolveTab(tab));
  }, [tab]);

  const handleTabChange = (nextTab: string) => {
    const typed = nextTab as 'client' | 'freelancer' | 'ai';
    setActiveTab(typed);
    navigate(`/how-it-works/${typed}`, { replace: true });
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <BackButton />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="primary" size="md">End-to-End Platform Lifecycle</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How SkillBridge Works
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Inspect the step-by-step client hiring workflow, freelancer delivery lifecycle, and embedded AI pipeline.
          </p>
        </div>

        <div className="flex justify-center">
          <Tabs
            activeId={activeTab}
            onChange={handleTabChange}
            items={[
              { id: 'client', label: 'Client Workflow (12 Steps)', icon: <Briefcase className="w-3.5 h-3.5" /> },
              { id: 'freelancer', label: 'Freelancer Workflow (14 Steps)', icon: <Users className="w-3.5 h-3.5" /> },
              { id: 'ai', label: 'Platform & AI Workflow', icon: <Cpu className="w-3.5 h-3.5" /> },
            ]}
          />
        </div>

        {activeTab === 'client' && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Client Hiring Lifecycle</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">From posting a scoped project to approving final escrow release</p>
              </div>
              <Link to="/register?role=client">
                <Button size="sm">Start Hiring <ArrowRight className="w-3.5 h-3.5" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CLIENT_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center gap-3"
                >
                  <span className="w-8 h-8 rounded-xl bg-brand-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{label}</p>
                  </div>
                  {idx < CLIENT_STEPS.length - 1 && <ArrowDown className="w-3.5 h-3.5 text-slate-400 sm:hidden" />}
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'freelancer' && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Freelancer Delivery Lifecycle</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">From verified onboarding to guaranteed milestone earnings</p>
              </div>
              <Link to="/register?role=freelancer">
                <Button size="sm" variant="secondary">Join as Freelancer <ArrowRight className="w-3.5 h-3.5" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FREELANCER_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center gap-3"
                >
                  <span className="w-8 h-8 rounded-xl bg-accent-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{label}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'ai' && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Platform &amp; AI Architecture</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">How automated risk guards, AI matching, and state transitions work together</p>
              </div>
              <Link to="/ai-features">
                <Button size="sm">Inspect All 11 AI Tools <ArrowRight className="w-3.5 h-3.5" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PLATFORM_AI_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
                >
                  <Badge variant="primary" size="sm">{item.step}</Badge>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
};
