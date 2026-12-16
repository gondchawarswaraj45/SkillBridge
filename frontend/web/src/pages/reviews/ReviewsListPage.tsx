import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Star, MessageSquareQuote, Plus, ExternalLink, Award } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';

export const ReviewsListPage: React.FC = () => {
  const location = useLocation();
  const { currentUser, reviewsList, contracts } = useApp();

  const isClientView =
    location.pathname.startsWith('/client') || currentUser.role === 'CLIENT';
  const targetRole: 'FREELANCER' | 'CLIENT' = isClientView ? 'CLIENT' : 'FREELANCER';

  const [scope, setScope] = useState<'RECEIVED' | 'ALL'>('RECEIVED');

  const roleReviews = useMemo(() => {
    if (scope === 'ALL') return reviewsList;
    return reviewsList.filter((r) => r.targetRole === targetRole);
  }, [reviewsList, scope, targetRole]);

  const stats = useMemo(() => {
    const received = reviewsList.filter((r) => r.targetRole === targetRole);
    const count = received.length;
    if (count === 0) {
      return {
        avgOverall: 5.0,
        count: 0,
        comm: 5.0,
        quality: 5.0,
        timeliness: 5.0,
        prof: 5.0,
      };
    }
    const sum = (fn: (x: (typeof received)[0]) => number) =>
      Math.round((received.reduce((a, b) => a + fn(b), 0) / count) * 100) / 100;

    return {
      avgOverall: sum((r) => r.overallRating),
      count,
      comm: sum((r) => r.communicationRating),
      quality: sum((r) => r.workQualityRating),
      timeliness: sum((r) => r.timelinessRating),
      prof: sum((r) => r.professionalismRating),
    };
  }, [reviewsList, targetRole]);

  return (
    <DashboardLayout
      role={isClientView ? 'client' : 'freelancer'}
      userName={currentUser.name}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500" />{' '}
              {isClientView ? 'Client Reviews & Feedback' : 'Freelancer Reviews & Ratings'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified multi-criteria ratings collected from completed SkillBridge escrow contracts.
            </p>
          </div>

          {contracts[0] && (
            <Link to={`/reviews/new/${contracts[0].id}`}>
              <Button variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5" /> Submit Contract Review
              </Button>
            </Link>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Average Rating</p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                {stats.avgOverall.toFixed(2)}{' '}
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                {stats.count} verified reviews
              </p>
            </div>
            <Badge variant="success" size="md">Top Rated</Badge>
          </Card>

          <Card className="p-6 md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
            <div>
              <p className="text-[11px] text-slate-400 font-bold">Communication</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.comm.toFixed(1)} / 5</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-bold">Work Quality</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.quality.toFixed(1)} / 5</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-bold">Timeliness</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.timeliness.toFixed(1)} / 5</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-bold">Professionalism</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.prof.toFixed(1)} / 5</p>
            </div>
          </Card>
        </div>

        {/* Toggle Received vs All */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={scope === 'RECEIVED' ? 'primary' : 'outline'}
              onClick={() => setScope('RECEIVED')}
            >
              Received ({reviewsList.filter((r) => r.targetRole === targetRole).length})
            </Button>
            <Button
              size="sm"
              variant={scope === 'ALL' ? 'primary' : 'outline'}
              onClick={() => setScope('ALL')}
            >
              All Contract Reviews ({reviewsList.length})
            </Button>
          </div>
        </div>

        {roleReviews.length === 0 ? (
          <EmptyState
            title="No reviews recorded yet"
            description="Reviews appear automatically once completed contracts are rated."
          />
        ) : (
          <div className="space-y-4">
            {roleReviews.map((rev) => (
              <Card key={rev.id} className="p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{rev.id}</span>
                    <Badge variant="warning" size="sm">
                      ★ {rev.overallRating.toFixed(1)} / 5.0
                    </Badge>
                    <Badge variant="primary" size="sm">
                      For {rev.recipientName}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-slate-400">{rev.createdAt}</span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {rev.projectTitle}
                </h3>

                <blockquote className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic flex items-start gap-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
                  <MessageSquareQuote className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <span>&ldquo;{rev.feedback}&rdquo;</span>
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-500">
                    Reviewed by <span className="font-bold">{rev.reviewerName}</span> ({rev.reviewerRole})
                  </span>
                  <div className="flex gap-2">
                    <Link to={`/reviews/new/${rev.contractId}`}>
                      <Button size="sm" variant="outline">Review Project</Button>
                    </Link>
                    <Link to={`/reviews/${rev.id}`}>
                      <Button size="sm" variant="primary">
                        Full Breakdown <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
