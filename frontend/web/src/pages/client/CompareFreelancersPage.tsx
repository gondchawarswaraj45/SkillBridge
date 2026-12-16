import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, GitCompare, Send, Star } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';

export const CompareFreelancersPage: React.FC = () => {
  const { freelancers, jobs, inviteFreelancer } = useApp();
  const [searchParams] = useSearchParams();

  const [selectedIds, setSelectedIds] = useState<number[]>(() => {
    const raw = searchParams.get('ids');
    if (raw) {
      const parsed = raw
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n) && freelancers.some((f) => f.id === n));
      if (parsed.length > 0) return parsed.slice(0, 4);
    }
    return freelancers.slice(0, 3).map((f) => f.id);
  });

  useEffect(() => {
    const raw = searchParams.get('ids');
    if (!raw) return;
    const parsed = raw
      .split(',')
      .map((n) => Number(n.trim()))
      .filter((n) => !Number.isNaN(n) && freelancers.some((f) => f.id === n));
    if (parsed.length > 0) setSelectedIds(parsed.slice(0, 4));
  }, [searchParams, freelancers]);

  const toggleCandidate = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : prev.length < 4
        ? [...prev, id]
        : prev
    );
  };

  const candidates = freelancers.filter((f) => selectedIds.includes(f.id));

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCompare className="w-6 h-6 text-brand-500" /> Compare Freelancers Side by Side
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select up to 4 specialists below to benchmark skills, rates, reviews, and AI compatibility side by side.
            </p>
          </div>
          <Link to="/client/freelancers">
            <Button variant="outline" size="sm">Back to Talent Search</Button>
          </Link>
        </div>

        {/* Quick Candidate Selector Pills */}
        <Card className="p-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-500 mr-2">Comparing:</span>
          {freelancers.map((f) => {
            const active = selectedIds.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleCandidate(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f.name}
              </button>
            );
          })}
        </Card>

        {/* Side-by-Side Comparison Matrix */}
        <Card className="p-6 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="py-4 pr-4 font-extrabold uppercase text-slate-400 w-44">Criteria</th>
                {candidates.map((f) => (
                  <th key={f.id} className="py-4 px-4 align-top">
                    <div className="flex items-center gap-3">
                      <Avatar name={f.name} size="md" status={f.availability === 'AVAILABLE' ? 'online' : 'busy'} />
                      <div>
                        <Link
                          to={`/client/freelancers/${f.id}`}
                          className="text-sm font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                        >
                          {f.name}
                        </Link>
                        <p className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">{f.title}</p>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">AI Matching Score</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4">
                    <Badge variant="success" size="sm">{f.matchScore}% Match</Badge>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Hourly Rate</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white text-sm">
                    {f.rateLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Experience</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-200">
                    {f.experienceYears} years
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Reviews &amp; Rating</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4 font-bold text-amber-500">
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-500" /> {f.rating.toFixed(2)} ({f.reviewsCount} reviews)
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Completed Projects / Earned</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                    {f.reviewsCount} projects · {f.earned}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Availability</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4">
                    <Badge variant={f.availability === 'AVAILABLE' ? 'success' : 'warning'} size="sm">
                      {f.availability}
                    </Badge>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Verified Skills</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {f.skills.map((s) => (
                        <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-slate-500">Portfolio Proof</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {f.portfolio.length} Case Studies
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{f.portfolio[0]?.title}</p>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-bold text-slate-500">Select Winner</td>
                {candidates.map((f) => (
                  <td key={f.id} className="py-4 px-4">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        inviteFreelancer(
                          f.id,
                          jobs[0]?.title || 'Selected Project',
                          `We selected ${f.name} after side-by-side comparison on SkillBridge.`
                        )
                      }
                    >
                      <Send className="w-3.5 h-3.5" /> Hire Selected Freelancer
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
      </div>
    </DashboardLayout>
  );
};
