import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/StatCard';

const ANALYTICS_SERIES = [
  { month: 'Jul', activeUsers: 5400, freelancers: 920, clients: 500, created: 210, completed: 184, cancelled: 9, revenue: 16400, refunds: 420 },
  { month: 'Aug', activeUsers: 6200, freelancers: 1140, clients: 640, created: 254, completed: 229, cancelled: 11, revenue: 19800, refunds: 390 },
  { month: 'Sep', activeUsers: 7400, freelancers: 1410, clients: 780, created: 302, completed: 275, cancelled: 12, revenue: 24500, refunds: 510 },
  { month: 'Oct', activeUsers: 8800, freelancers: 1710, clients: 930, created: 368, completed: 342, cancelled: 10, revenue: 28900, refunds: 310 },
  { month: 'Nov', activeUsers: 10300, freelancers: 2010, clients: 1110, created: 425, completed: 400, cancelled: 8, revenue: 34200, refunds: 240 },
  { month: 'Dec', activeUsers: 11900, freelancers: 2380, clients: 1310, created: 492, completed: 472, cancelled: 7, revenue: 41600, refunds: 190 },
];

export const AdminAnalyticsPage: React.FC = () => {
  const location = useLocation();
  const mode = location.pathname.includes('/analytics/users')
    ? 'USERS'
    : location.pathname.includes('/analytics/projects')
    ? 'PROJECTS'
    : location.pathname.includes('/analytics/financial')
    ? 'FINANCIAL'
    : 'OVERVIEW';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-brand-500" />{' '}
              {mode === 'USERS'
                ? 'User Registration & Engagement Analytics'
                : mode === 'PROJECTS'
                ? 'Project Lifecycle & Completion Analytics'
                : mode === 'FINANCIAL'
                ? 'Financial Fees & Escrow Analytics'
                : 'Platform Analytics Suite'}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/admin/analytics"><Button size="sm" variant={mode === 'OVERVIEW' ? 'primary' : 'outline'}>Overview</Button></Link>
            <Link to="/admin/analytics/users"><Button size="sm" variant={mode === 'USERS' ? 'primary' : 'outline'}>User Trends</Button></Link>
            <Link to="/admin/analytics/projects"><Button size="sm" variant={mode === 'PROJECTS' ? 'primary' : 'outline'}>Project SLA</Button></Link>
            <Link to="/admin/analytics/financial"><Button size="sm" variant={mode === 'FINANCIAL' ? 'primary' : 'outline'}>Financial</Button></Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Monthly Active Users" value="11,900" change="+15.5%" isPositive={true} />
          <StatCard title="Project Completion Rate" value="95.9%" change="+1.8%" isPositive={true} />
          <StatCard title="Hiring Conversion" value="24.6%" change="+3.2%" isPositive={true} />
          <StatCard title="Dispute / Refund Ratio" value="0.45%" change="-0.2%" isPositive={true} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(mode === 'OVERVIEW' || mode === 'USERS') && (
            <Card className="p-5 space-y-3">
              <h2 className="text-xs font-extrabold uppercase text-slate-500">Freelancer &amp; Client Growth</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ANALYTICS_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="freelancers" name="Freelancers" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.18} />
                    <Area type="monotone" dataKey="clients" name="Clients" stroke="#10b981" fill="#10b981" fillOpacity={0.18} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {(mode === 'OVERVIEW' || mode === 'PROJECTS') && (
            <Card className="p-5 space-y-3">
              <h2 className="text-xs font-extrabold uppercase text-slate-500">Created vs Completed Projects</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ANALYTICS_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="created" name="Created" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {(mode === 'OVERVIEW' || mode === 'FINANCIAL') && (
            <Card className="p-5 space-y-3 lg:col-span-2">
              <h2 className="text-xs font-extrabold uppercase text-slate-500">Platform Revenue vs Escrow Refunds ($)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ANALYTICS_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#10b981" strokeWidth={3} />
                    <Line type="monotone" dataKey="refunds" name="Refunds ($)" stroke="#ef4444" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
