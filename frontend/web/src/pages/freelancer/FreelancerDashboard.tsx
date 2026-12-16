import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  FileText,
  MessageSquare,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { proposalStatusBadge } from '@/components/marketplace/ProposalCard';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MONTHLY_EARNINGS = [
  { label: 'May', earnings: 2400 },
  { label: 'Jun', earnings: 3200 },
  { label: 'Jul', earnings: 2800 },
  { label: 'Aug', earnings: 4500 },
  { label: 'Sep', earnings: 5100 },
  { label: 'Oct', earnings: 6850 },
];

const WEEKLY_EARNINGS = [
  { label: 'Mon', earnings: 420 },
  { label: 'Tue', earnings: 650 },
  { label: 'Wed', earnings: 310 },
  { label: 'Thu', earnings: 890 },
  { label: 'Fri', earnings: 1200 },
  { label: 'Sat', earnings: 480 },
];

export const FreelancerDashboard: React.FC = () => {
  const {
    currentUser,
    jobs,
    proposals,
    contracts,
    milestones,
    chatThreads,
    meetings,
    freelancerProfile,
  } = useApp();

  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly' | 'total'>('monthly');

  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const completedContractsCount = contracts.filter((c) => c.status === 'COMPLETED').length;
  const pendingProposalsCount = proposals.filter(
    (p) => p.status === 'SUBMITTED' || p.status === 'SHORTLISTED'
  ).length;

  const recommendedJobs = [...jobs]
    .filter((j) => j.status === 'OPEN')
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  // Profile completion calculation
  const completionChecks = [
    { label: 'Professional Bio', done: Boolean(freelancerProfile.description?.trim()) },
    { label: 'Verified Stack Skills', done: freelancerProfile.skills.length >= 3 },
    { label: 'Resume Uploaded', done: Boolean(freelancerProfile.resumeFileName) },
    { label: 'Portfolio Projects', done: freelancerProfile.portfolio.length > 0 },
    { label: 'GitHub Connected', done: Boolean(freelancerProfile.githubUrl) },
  ];
  const completedChecks = completionChecks.filter((c) => c.done).length;
  const profilePct = Math.round((completedChecks / completionChecks.length) * 100);
  const missingChecks = completionChecks.filter((c) => !c.done);

  const chartData =
    chartPeriod === 'weekly'
      ? WEEKLY_EARNINGS
      : MONTHLY_EARNINGS.map((item) =>
          chartPeriod === 'total' ? { ...item, earnings: item.earnings * 1.4 } : item
        );

  const weeklySum = WEEKLY_EARNINGS.reduce((acc, d) => acc + d.earnings, 0);
  const monthlySum = 6850;

  return (
    <DashboardLayout role="freelancer" userName={currentUser.name} userEmail={currentUser.email}>
      {/* Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 text-white shadow-soft-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {freelancerProfile.availability} · ${freelancerProfile.hourlyRate}/hr · Top Rated
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser.name.split(' ')[0]}!
          </h1>
          <p className="text-brand-100 text-sm mt-1 max-w-xl">
            You have <span className="font-bold text-white">{activeContracts.length} active projects</span> and{' '}
            <span className="font-bold text-white">{pendingProposalsCount} active proposals</span> under review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/freelancer/jobs">
            <Button size="md" className="bg-white text-brand-600 hover:bg-slate-100 border-none font-bold">
              Find Projects
            </Button>
          </Link>
          <Link to="/freelancer/onboarding/welcome">
            <Button size="md" variant="outline" className="border-white/30 text-white hover:bg-white/10">
              Setup Wizard
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 Required Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Earnings"
          value={`$${currentUser.balance.toLocaleString()}`}
          change="+18.4%"
          isPositive
          icon={<DollarSign className="w-5 h-5" />}
        />
        <StatCard
          title="Active Projects"
          value={activeContracts.length}
          change="On Schedule"
          isPositive
          icon={<Briefcase className="w-5 h-5" />}
        />
        <StatCard
          title="Pending Proposals"
          value={pendingProposalsCount}
          change={`${proposals.filter((p) => p.status === 'SHORTLISTED').length} Shortlisted`}
          isPositive
          icon={<FileText className="w-5 h-5" />}
        />
        <StatCard
          title="Completed Projects"
          value={completedContractsCount + 12}
          change="99% On-Time"
          isPositive
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          title="Profile Views"
          value="342"
          change="+24 this week"
          isPositive
          icon={<Eye className="w-5 h-5" />}
        />
        <StatCard
          title="Average Rating"
          value="4.98 ★"
          change="38 Reviews"
          isPositive
          icon={<Star className="w-5 h-5" />}
        />
      </div>

      {/* Section A (Earnings Overview) & Section H (Profile Completion) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                Earnings Overview
                <Badge variant="success" size="sm">
                  <TrendingUp className="w-3 h-3 mr-1" /> +24% YoY
                </Badge>
              </h2>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span>Weekly: <strong className="text-slate-900 dark:text-white">${weeklySum.toLocaleString()}</strong></span>
                <span>Monthly: <strong className="text-slate-900 dark:text-white">${monthlySum.toLocaleString()}</strong></span>
                <span>Total: <strong className="text-emerald-600 dark:text-emerald-400">${currentUser.balance.toLocaleString()}</strong></span>
              </div>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
              {(['weekly', 'monthly', 'total'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setChartPeriod(period)}
                  className={`px-3 py-1 rounded-lg capitalize transition-colors ${
                    chartPeriod === period
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-soft-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="freelancerEarningsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5146E5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#5146E5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" opacity={0.25} />
                <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#5146E5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#freelancerEarningsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Section H: Profile Completion & Section F: AI Career Suggestions */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white">Profile Completion</h2>
              <Badge variant={profilePct === 100 ? 'success' : 'primary'} size="sm">
                {profilePct}%
              </Badge>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500"
                style={{ width: `${profilePct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {missingChecks.length > 0
                ? `Complete remaining: ${missingChecks.map((m) => m.label).join(', ')}`
                : 'Your verified profile meets 100% of marketplace best practices!'}
            </p>
            <Link to="/freelancer/profile" className="block">
              <Button variant="outline" size="sm" className="w-full">
                Complete Profile
              </Button>
            </Link>
          </Card>

          <Card className="p-6 space-y-3 bg-gradient-to-br from-brand-50/70 to-accent-50/60 dark:from-slate-900 dark:to-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-accent-500" /> AI Career Suggestions
              </h2>
              <Badge variant="secondary" size="sm">Score 92</Badge>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <li>• Skills to learn: Next.js App Router, Kubernetes Observability</li>
              <li>• Resume tip: Quantify backend SLA latency improvements</li>
              <li>• {recommendedJobs.length} projects match 90%+ of your stack today</li>
            </ul>
            <Link to="/freelancer/ai" className="block pt-1">
              <Button variant="primary" size="sm" className="w-full">
                Open AI Career Center
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      {/* Section C (Active Projects) & Section D (Recent Proposals) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Active Projects</h2>
            <Link to="/freelancer/projects" className="text-xs font-bold text-brand-500 hover:underline">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {activeContracts.map((contract) => (
              <div
                key={contract.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{contract.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Client: {contract.clientName} · Due {contract.dueDate}
                    </p>
                  </div>
                  <Badge variant="success" size="sm">{contract.progress}%</Badge>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${contract.progress}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 truncate mr-2">
                    Next: {contract.milestoneCurrent}
                  </span>
                  <Link to={`/workspace/${contract.id}`}>
                    <Button size="sm" variant="outline">
                      Open Project <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Recent Proposals</h2>
            <Link to="/freelancer/proposals" className="text-xs font-bold text-brand-500 hover:underline">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {proposals.slice(0, 4).map((p) => {
              const info = proposalStatusBadge(p.status, p.clientViewed);
              return (
                <Link
                  key={p.id}
                  to={`/freelancer/proposals/${p.id}`}
                  className="block p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{p.jobTitle}</h3>
                    <Badge variant={info.variant} size="sm">{info.label}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    <span>{p.submittedAt} · {p.clientName}</span>
                    <span className="font-extrabold text-brand-600 dark:text-brand-400">
                      ${p.proposedBudget.toLocaleString()}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Section E (Upcoming Deadlines) & Section G (Recent Messages) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-500" /> Upcoming Deadlines
            </h2>
            <Link to="/freelancer/calendar" className="text-xs font-bold text-brand-500 hover:underline">
              View Calendar →
            </Link>
          </div>

          <div className="space-y-2.5">
            {milestones.slice(0, 3).map((m) => (
              <div
                key={m.num}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{m.title}</p>
                  <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-amber-500" /> {m.date}
                  </p>
                </div>
                <Badge variant={m.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                  ${m.amount.toLocaleString()}
                </Badge>
              </div>
            ))}
            {meetings.slice(0, 1).map((mt) => (
              <div
                key={mt.id}
                className="p-3.5 rounded-xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900/40 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{mt.title}</p>
                  <p className="text-slate-500 dark:text-slate-400">Meeting · {mt.scheduledFor}</p>
                </div>
                <Link to="/freelancer/meetings" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
                  Join →
                </Link>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-accent-500" /> Recent Messages
            </h2>
            <Link to="/freelancer/messages" className="text-xs font-bold text-brand-500 hover:underline">
              Open Messages →
            </Link>
          </div>

          <div className="space-y-2.5">
            {chatThreads.slice(0, 3).map((thread) => (
              <Link
                key={thread.id}
                to="/freelancer/messages"
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={thread.participantName} size="sm" status={thread.status} />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {thread.participantName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {thread.company} · {thread.contractRef}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{thread.lastTime}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Section B: AI Recommended Projects */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-extrabold text-xl text-slate-900 dark:text-white">AI Recommended Projects</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Curated matches based on your verified skills, preferences, and rate band
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/freelancer/recommendations">
              <Button variant="outline" size="sm">Match Score Breakdown</Button>
            </Link>
            <Link to="/freelancer/jobs">
              <Button variant="ghost" size="sm" className="text-brand-500 font-bold">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedJobs.map((job) => (
            <Card key={job.id} hoverEffect className="flex flex-col justify-between p-6">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success" size="sm">
                    <Sparkles className="w-3 h-3 mr-1" /> {job.matchScore}% Match
                  </Badge>
                  <span className="text-[11px] text-slate-400">{job.postedTime}</span>
                </div>
                <Link
                  to={`/freelancer/jobs/${job.id}`}
                  className="block font-extrabold text-base text-slate-900 dark:text-white hover:text-brand-500 line-clamp-2"
                >
                  {job.title}
                </Link>
                <p className="text-xs text-slate-500 dark:text-slate-400">Client: {job.client}</p>
                <p className="text-sm font-extrabold text-brand-600 dark:text-brand-400">{job.budget}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link to={`/freelancer/jobs/${job.id}`} className="text-xs font-bold text-brand-500 hover:underline">
                  View Scope
                </Link>
                <Link to={`/freelancer/jobs/${job.id}/apply`}>
                  <Button size="sm" variant="primary">Apply Now</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
