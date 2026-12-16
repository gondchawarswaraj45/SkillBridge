import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  FolderCheck,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const ClientDashboard: React.FC = () => {
  const {
    currentUser,
    jobs,
    contracts,
    freelancers,
    proposals,
    milestones,
    transactions,
    chatThreads,
    clientProfile,
  } = useApp();

  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const completedProjectsCount = contracts.filter((c) => c.status === 'COMPLETED').length;
  const pendingProposalsCount = proposals.filter(
    (p) => p.status === 'SUBMITTED' || p.status === 'SHORTLISTED'
  ).length;
  const totalEscrow = contracts.reduce((acc, c) => acc + c.escrowLocked, 0);
  const releasedSpend = transactions
    .filter((t) => t.type === 'MILESTONE_RELEASE')
    .reduce((acc, t) => acc + t.amount, 0);
  const upcomingMilestoneTotal = milestones
    .filter((m) => m.status === 'UPCOMING' || m.status === 'IN_PROGRESS' || m.status === 'IN_REVIEW')
    .reduce((acc, m) => acc + m.amount, 0);

  const progressChartData = contracts.map((c) => ({
    name: c.title.split(' ').slice(0, 2).join(' '),
    progress: c.progress,
  }));

  const recommendedTalent = [...freelancers]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  return (
    <DashboardLayout role="client" userName={clientProfile.companyName} userEmail={clientProfile.email}>
      {/* Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-accent-600 via-indigo-600 to-brand-600 text-white shadow-soft-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" /> Verified Enterprise Client ·{' '}
            {clientProfile.companyName}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Client Supervision Console
          </h1>
          <p className="text-accent-100 text-sm mt-1 max-w-xl">
            <span className="font-bold text-white">{activeContracts.length} active contracts</span> running with{' '}
            <span className="font-bold text-white">${totalEscrow.toLocaleString()} held in escrow</span> and{' '}
            <span className="font-bold text-white">{pendingProposalsCount} proposals</span> pending review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/client/projects/new">
            <Button size="md" className="bg-white text-accent-700 hover:bg-slate-100 border-none font-bold">
              <Plus className="w-4 h-4" /> Post New Project
            </Button>
          </Link>
          <Link to="/client/freelancers">
            <Button size="md" variant="outline" className="border-white/30 text-white hover:bg-white/10">
              Find Freelancers
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Projects" value={jobs.length} change="Active Briefs" isPositive icon={<Briefcase className="w-5 h-5" />} />
        <StatCard
          title="Active Projects"
          value={activeContracts.length}
          change="On Track"
          isPositive
          icon={<FolderCheck className="w-5 h-5" />}
        />
        <StatCard
          title="Completed Projects"
          value={completedProjectsCount + 4}
          change="Verified"
          isPositive
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          title="Pending Proposals"
          value={pendingProposalsCount}
          change="Needs Review"
          isPositive
          icon={<FileText className="w-5 h-5" />}
        />
        <StatCard
          title="Total Spent"
          value={`$${(releasedSpend + 14200).toLocaleString()}`}
          change="Escrow Audited"
          isPositive
          icon={<DollarSign className="w-5 h-5" />}
        />
        <StatCard
          title="Available Balance"
          value={`$${currentUser.balance.toLocaleString()}`}
          change={`$${totalEscrow.toLocaleString()} Locked`}
          isPositive
          icon={<Wallet className="w-5 h-5" />}
        />
      </div>

      {/* Section A (Project Overview) & Section D (Project Progress Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Project Overview</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Ongoing contracts &amp; milestone progress</p>
            </div>
            <Link to="/client/projects">
              <Button variant="outline" size="sm">View All Projects</Button>
            </Link>
          </div>

          <div className="space-y-3">
            {activeContracts.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{c.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Specialist: <span className="font-bold">{c.freelancerName}</span> · Due {c.dueDate}
                    </p>
                  </div>
                  <Badge variant="primary" size="sm">{c.progress}% Done</Badge>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-accent-500" style={{ width: `${c.progress}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 truncate mr-2">
                    Milestone: {c.milestoneCurrent}
                  </span>
                  <Link to={`/workspace/${c.id}`} className="font-bold text-brand-500 hover:underline shrink-0">
                    Open Workspace →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Project Progress</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Milestone completion rate per contract</p>
            </div>
            <Badge variant="success" size="sm">Live Sync</Badge>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" opacity={0.25} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="progress" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Section B (Recent Proposals) & Section G (Payment Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Recent Proposals</h2>
            <Link to="/client/proposals">
              <Button variant="outline" size="sm">Review Proposals</Button>
            </Link>
          </div>

          <div className="space-y-3">
            {proposals.slice(0, 4).map((p) => {
              const info = proposalStatusBadge(p.status, p.clientViewed);
              return (
                <div
                  key={p.id}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">{p.freelancerName}</span>
                      <Badge variant={info.variant} size="sm">{info.label}</Badge>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">{p.jobTitle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-brand-600 dark:text-brand-400">
                      ${p.proposedBudget.toLocaleString()}
                    </span>
                    <Link to="/client/proposals" className="font-bold text-accent-600 dark:text-accent-400 hover:underline">
                      Inspect →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-500" /> Payment Summary
            </h2>
            <Link to="/client/payments" className="text-xs font-bold text-brand-500 hover:underline">
              Ledger →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-400">Total Spending</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                ${(releasedSpend + 14200).toLocaleString()}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-400">Pending Escrow</p>
              <p className="text-base font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                ${totalEscrow.toLocaleString()}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-400">Released Payments</p>
              <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                ${releasedSpend.toLocaleString()}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-400">Upcoming Milestones</p>
              <p className="text-base font-extrabold text-brand-600 dark:text-brand-400 mt-1">
                ${upcomingMilestoneTotal.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Section E (Upcoming Deadlines), Section F (Messages) & Section H (AI Recommendations) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-500" /> Upcoming Deadlines
            </h2>
            <Link to="/client/calendar" className="text-xs font-bold text-brand-500 hover:underline">
              Calendar →
            </Link>
          </div>
          {milestones.slice(0, 3).map((m) => (
            <div
              key={m.num}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs"
            >
              <div className="min-w-0 pr-2">
                <p className="font-bold text-slate-900 dark:text-white truncate">{m.title}</p>
                <p className="text-slate-400 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" /> {m.date}
                </p>
              </div>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">
                ${m.amount}
              </span>
            </div>
          ))}
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-accent-500" /> Recent Messages
            </h2>
            <Link to="/client/messages" className="text-xs font-bold text-brand-500 hover:underline">
              Open Inbox →
            </Link>
          </div>
          {chatThreads.slice(0, 3).map((t) => (
            <Link
              key={t.id}
              to="/client/messages"
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 flex items-center justify-between gap-2 text-xs transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar name={t.participantName} size="sm" status={t.status} />
                <div className="min-w-0">
                  <p className="font-extrabold text-slate-900 dark:text-white truncate">{t.participantName}</p>
                  <p className="text-slate-400 truncate">{t.contractRef}</p>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">{t.lastTime}</span>
            </Link>
          ))}
        </Card>

        <Card className="p-6 space-y-3 bg-gradient-to-br from-brand-50/70 to-accent-50/70 dark:from-slate-900 dark:to-slate-800">
          <h2 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-500" /> AI Hiring Recommendations
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Use AI Talent Matching to score candidate compatibility against active project specs and compare top matches
            side by side.
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <Link to="/client/ai/talent-matching">
              <Button variant="primary" size="sm" className="w-full">Launch AI Talent Matcher</Button>
            </Link>
            <Link to="/client/freelancers/compare">
              <Button variant="outline" size="sm" className="w-full">Compare Shortlisted Talent</Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Section C: Recommended Freelancers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-xl text-slate-900 dark:text-white">Recommended Freelancers</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Top AI-matched specialists for your domain</p>
          </div>
          <Link to="/client/freelancers">
            <Button variant="outline" size="sm">
              Find Talent <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedTalent.map((f) => (
            <Card key={f.id} hoverEffect className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar name={f.name} size="md" status={f.availability === 'AVAILABLE' ? 'online' : 'busy'} />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{f.name}</h3>
                      <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold">{f.title}</p>
                    </div>
                  </div>
                  <Badge variant="success" size="sm">{f.matchScore}% Match</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {f.rating.toFixed(2)} ({f.reviewsCount})
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{f.rateLabel}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Link to={`/client/freelancers/${f.id}`}>
                  <Button variant="outline" size="sm" className="w-full">View Profile</Button>
                </Link>
                <Link to={`/client/hire/${f.id}`}>
                  <Button variant="primary" size="sm" className="w-full">Hire</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
