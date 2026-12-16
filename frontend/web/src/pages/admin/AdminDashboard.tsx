import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  Eye,
  Check,
  X,
  AlertTriangle,
  UserCheck,
  Building2,
  FolderCheck,
  Receipt,
  Scale,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AdminLayout } from '@/layouts/AdminLayout';
import { StatCard } from '@/components/ui/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { useApp, FlaggedAccount } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

const MONTHLY_METRICS = [
  { month: 'Jul', users: 1420, projects: 210, revenue: 16400, freelancers: 920, clients: 500, completionRate: 88, escrow: 112000, released: 89000 },
  { month: 'Aug', users: 1780, projects: 254, revenue: 19800, freelancers: 1140, clients: 640, completionRate: 90, escrow: 138000, released: 110000 },
  { month: 'Sep', users: 2190, projects: 302, revenue: 24500, freelancers: 1410, clients: 780, completionRate: 91, escrow: 168000, released: 136000 },
  { month: 'Oct', users: 2640, projects: 368, revenue: 28900, freelancers: 1710, clients: 930, completionRate: 93, escrow: 204000, released: 169000 },
  { month: 'Nov', users: 3120, projects: 425, revenue: 34200, freelancers: 2010, clients: 1110, completionRate: 94, escrow: 249000, released: 208000 },
  { month: 'Dec', users: 3690, projects: 492, revenue: 41600, freelancers: 2380, clients: 1310, completionRate: 96, escrow: 294000, released: 248000 },
];

const REVENUE_BY_CATEGORY = [
  { name: 'Web & Spring Boot', value: 48200 },
  { name: 'AI & ML Engineering', value: 36400 },
  { name: 'Mobile (Expo / React Native)', value: 27900 },
  { name: 'UI/UX & Product Systems', value: 18500 },
  { name: 'DevOps & Cloud', value: 11000 },
];

const PIE_COLORS = ['#4f46e5', '#7c3aed', '#10b981', '#f59e0b', '#ec4899'];

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    usersList,
    jobs,
    contracts,
    transactions,
    flaggedAccounts,
    securityReports,
    suspendAccount,
    pendingVerifications,
    approveVerification,
    rejectVerification,
  } = useApp();
  const { addAuditLog } = usePlatform();

  const [inspectedAccount, setInspectedAccount] = useState<FlaggedAccount | null>(null);

  const metrics = useMemo(() => {
    const freelancersCount = usersList.filter((u) => u.role === 'FREELANCER').length;
    const clientsCount = usersList.filter((u) => u.role === 'CLIENT').length;
    const activeProjects = jobs.filter((j) => j.status === 'OPEN' || j.status === 'IN_PROGRESS').length;
    const completedProjects =
      contracts.filter((c) => c.status === 'COMPLETED').length +
      jobs.filter((j) => j.status === 'COMPLETED').length;
    const totalFees = transactions.reduce((acc, t) => acc + t.fee, 0);
    const pendingDisputes =
      contracts.filter((c) => c.status === 'DISPUTED').length +
      securityReports.filter((r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW').length;
    const suspicious = flaggedAccounts.filter((a) => a.status === 'ACTIVE').length;

    return {
      totalUsers: 24180 + usersList.length,
      totalFreelancers: 15890 + freelancersCount,
      totalClients: 8290 + clientsCount,
      totalProjects: 4812 + jobs.length,
      activeProjects: 612 + activeProjects,
      completedProjects: 3940 + completedProjects,
      totalTransactions: 18420 + transactions.length,
      platformRevenue: 142000 + totalFees,
      pendingDisputes,
      suspicious,
    };
  }, [usersList, jobs, contracts, transactions, securityReports, flaggedAccounts]);

  const recentActivities = useMemo(() => {
    const items: Array<{ id: string; tag: string; tone: 'primary' | 'success' | 'danger' | 'warning'; title: string; time: string; link: string }> = [];

    usersList.slice(0, 2).forEach((u) =>
      items.push({
        id: `reg-${u.id}`,
        tag: 'NEW USER',
        tone: 'primary',
        title: `${u.name} registered as ${u.role}`,
        time: u.joinedAt,
        link: `/admin/users/${u.id}`,
      })
    );
    jobs.slice(0, 2).forEach((j) =>
      items.push({
        id: `job-${j.id}`,
        tag: 'NEW PROJECT',
        tone: 'success',
        title: `${j.title} posted by ${j.client}`,
        time: j.postedTime,
        link: `/admin/projects/${j.id}`,
      })
    );
    securityReports.slice(0, 2).forEach((r) =>
      items.push({
        id: `rpt-${r.id}`,
        tag: 'REPORT',
        tone: 'warning',
        title: `${r.id}: ${r.targetName} (${r.reportType.replace(/_/g, ' ')})`,
        time: r.submittedAt,
        link: '/admin/reports',
      })
    );
    transactions
      .filter((t) => t.status === 'FAILED')
      .slice(0, 2)
      .forEach((t) =>
        items.push({
          id: `fail-${t.id}`,
          tag: 'PAYMENT FAIL',
          tone: 'danger',
          title: `${t.id}: ${t.description} ($${t.amount})`,
          time: t.date,
          link: `/admin/payments/${t.id}`,
        })
      );

    return items.slice(0, 8);
  }, [usersList, jobs, securityReports, transactions]);

  const handleSuspend = (acc: FlaggedAccount) => {
    suspendAccount(acc.id);
    addAuditLog(currentUser.name, 'ACCOUNT_SUSPENDED', acc.user, `Suspended ${acc.id}: ${acc.reason}`);
  };

  return (
    <AdminLayout>
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-soft-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-semibold mb-3 border border-rose-500/30">
            <ShieldAlert className="w-3.5 h-3.5" /> AI Fraud Guard Active (Real-Time Heuristics)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            SkillBridge Platform Governance Console
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">
            <span className="text-white font-bold">{metrics.suspicious} active anomalies</span> and{' '}
            <span className="text-amber-300 font-bold">{metrics.pendingDisputes} open reports/disputes</span> awaiting moderator review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {flaggedAccounts[0] && (
            <Button
              size="md"
              variant="danger"
              onClick={() => setInspectedAccount(flaggedAccounts[0])}
              className="gap-2 font-bold"
            >
              Inspect Top Alert
            </Button>
          )}
          <Link to="/admin/revenue">
            <Button size="md" variant="outline" className="border-slate-700 text-slate-200 hover:bg-slate-800">
              Revenue Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* 10 Platform KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Users"
          value={metrics.totalUsers.toLocaleString()}
          change="+5.2%"
          isPositive={true}
          icon={<Users className="w-4 h-4 text-brand-600" />}
        />
        <StatCard
          title="Total Freelancers"
          value={metrics.totalFreelancers.toLocaleString()}
          change="+6.1%"
          isPositive={true}
          icon={<UserCheck className="w-4 h-4 text-emerald-600" />}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/60"
        />
        <StatCard
          title="Total Clients"
          value={metrics.totalClients.toLocaleString()}
          change="+4.8%"
          isPositive={true}
          icon={<Building2 className="w-4 h-4 text-purple-600" />}
          iconBgColor="bg-purple-50 dark:bg-purple-950/60"
        />
        <StatCard
          title="Total Projects"
          value={metrics.totalProjects.toLocaleString()}
          change="+11.4%"
          isPositive={true}
          icon={<Briefcase className="w-4 h-4 text-blue-600" />}
        />
        <StatCard
          title="Active Projects"
          value={metrics.activeProjects.toLocaleString()}
          change="Live"
          isPositive={true}
          icon={<Activity className="w-4 h-4 text-cyan-600" />}
        />
        <StatCard
          title="Completed Projects"
          value={metrics.completedProjects.toLocaleString()}
          change="96% SLA"
          isPositive={true}
          icon={<FolderCheck className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          title="Total Transactions"
          value={metrics.totalTransactions.toLocaleString()}
          change="+18%"
          isPositive={true}
          icon={<Receipt className="w-4 h-4 text-indigo-600" />}
        />
        <StatCard
          title="Platform Revenue"
          value={`$${metrics.platformRevenue.toLocaleString()}`}
          change="+24.1%"
          isPositive={true}
          icon={<DollarSign className="w-4 h-4 text-emerald-600" />}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/60"
        />
        <StatCard
          title="Pending Disputes"
          value={String(metrics.pendingDisputes)}
          change="Triage"
          isPositive={false}
          icon={<Scale className="w-4 h-4 text-amber-600" />}
          iconBgColor="bg-amber-50 dark:bg-amber-950/60"
        />
        <StatCard
          title="Suspicious Activities"
          value={String(metrics.suspicious)}
          change="AI Guard"
          isPositive={false}
          icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
          iconBgColor="bg-rose-50 dark:bg-rose-950/60"
        />
      </div>

      {/* 7 Recharts Analytics Visualizations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-500" /> Marketplace Growth &amp; Telemetry Charts
          </h2>
          <Badge variant="primary" size="sm">7 Live Series</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. User Registration Graph */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              1. User Registration Velocity
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 2. Project Creation Graph */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              2. Monthly Project Creation
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="projects" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 3. Monthly Revenue */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              3. Monthly Platform Revenue ($)
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 4. Freelancer vs Client Growth */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              4. Freelancer &amp; Client Growth Comparison
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="freelancers" name="Freelancers" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.15} />
                  <Area type="monotone" dataKey="clients" name="Clients" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 5. Project Completion Rate */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              5. Project Completion SLA (%)
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[80, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="completionRate" stroke="#06b6d4" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 6. Payment Statistics */}
          <Card className="p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              6. Escrow Locked vs Released Payments ($)
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="escrow" name="Escrow Deposits" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="released" name="Released Payouts" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* 7. Revenue by Category + Recent Activities Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              7. Revenue Share by Marketplace Category
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={REVENUE_BY_CATEGORY}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {REVENUE_BY_CATEGORY.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Recent Platform Activities
              </h3>
              <Link to="/admin/audit-logs" className="text-xs font-bold text-brand-500 hover:underline">
                Full Audit Logs →
              </Link>
            </div>
            <div className="space-y-2.5">
              {recentActivities.map((act) => (
                <Link
                  key={act.id}
                  to={act.link}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Badge variant={act.tone} size="sm">{act.tag}</Badge>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {act.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{act.time}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* AI Fraud & Security Anomalies */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" /> AI Fraud &amp; Scam Detection Queue
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Autonomous heuristics monitoring off-platform solicitation and cloned profiles
            </p>
          </div>
          <Link to="/admin/reports">
            <Button size="sm" variant="outline">Open Full Queue</Button>
          </Link>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs font-bold uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Account ID</th>
                  <th className="px-6 py-4">Entity</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Risk Severity</th>
                  <th className="px-6 py-4">Detected Anomaly</th>
                  <th className="px-6 py-4">AI Confidence</th>
                  <th className="px-6 py-4 text-right">Moderator Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {flaggedAccounts.map((account) => (
                  <tr key={account.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-xs font-mono font-bold text-slate-500">{account.id}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{account.user}</p>
                      <span className="text-[11px] text-slate-400">Role: {account.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={account.status === 'SUSPENDED' ? 'danger' : 'neutral'} size="sm">
                        {account.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={account.riskLevel === 'HIGH' ? 'danger' : 'warning'} size="sm">
                        {account.riskLevel}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs">
                      {account.reason}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-brand-600 dark:text-brand-400">
                      {account.aiConfidence}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => setInspectedAccount(account)} className="text-xs">
                        <Eye className="w-3.5 h-3.5 mr-1" /> Inspect
                      </Button>
                      {account.status !== 'SUSPENDED' ? (
                        <Button size="sm" variant="danger" onClick={() => handleSuspend(account)} className="text-xs">
                          Suspend
                        </Button>
                      ) : (
                        <span className="text-xs text-rose-500 font-bold">Suspended ✓</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* User Verification Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
              Pending Identity &amp; Enterprise Verifications
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Users awaiting verified badges ({pendingVerifications.length} pending)
            </p>
          </div>
          <Link to="/admin/verifications">
            <Button size="sm" variant="outline">Manage All Verifications</Button>
          </Link>
        </div>

        {pendingVerifications.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-bold text-slate-900 dark:text-white">All Verifications Processed</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingVerifications.map((item) => (
              <Card key={item.id} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={item.name} size="md" />
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white">{item.name}</h4>
                        <Badge variant="primary" size="sm" className="mt-1">{item.role}</Badge>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">{item.date}</span>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">Category: {item.specialty}</p>
                    <p className="text-slate-500 dark:text-slate-400">Docs: {item.idStatus}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      rejectVerification(item.id);
                      addAuditLog(currentUser.name, 'VERIFICATION_REJECTED', item.name, 'Rejected KYC submission.');
                    }}
                  >
                    <X className="w-3.5 h-3.5 mr-1" /> Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      approveVerification(item.id);
                      addAuditLog(currentUser.name, 'VERIFICATION_APPROVED', item.name, 'Granted verified checkmark.');
                    }}
                    className="gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Approve Badge
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Inspect Anomaly Modal */}
      {inspectedAccount && (
        <Modal
          isOpen={!!inspectedAccount}
          onClose={() => setInspectedAccount(null)}
          title={`Security Audit: ${inspectedAccount.id}`}
          description={`Entity: ${inspectedAccount.user} (${inspectedAccount.role})`}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-1">
              <p className="text-xs font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" /> Primary AI Anomaly Flag
              </p>
              <p className="text-xs font-medium">{inspectedAccount.reason}</p>
            </div>

            <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <p><span className="font-bold">AI Confidence:</span> {inspectedAccount.aiConfidence}</p>
              <p><span className="font-bold">Detected:</span> {inspectedAccount.date}</p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <Button variant="outline" onClick={() => setInspectedAccount(null)}>
                Close Audit
              </Button>
              {inspectedAccount.status !== 'SUSPENDED' && (
                <Button
                  variant="danger"
                  onClick={() => {
                    handleSuspend(inspectedAccount);
                    setInspectedAccount(null);
                  }}
                >
                  Confirm Immediate Suspension
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
