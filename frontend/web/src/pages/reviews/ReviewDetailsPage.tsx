import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Star, Award, ExternalLink, MessageSquareQuote } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';

const ScoreBar: React.FC<{ label: string; score: number }> = ({ label, score }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs font-bold">
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
      <span className="text-slate-900 dark:text-white">{score.toFixed(1)} / 5.0</span>
    </div>
    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
      <div
        className="h-full bg-amber-400 rounded-full"
        style={{ width: `${Math.min(100, (score / 5) * 100)}%` }}
      />
    </div>
  </div>
);

export const ReviewDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, reviewsList } = useApp();

  const review = reviewsList.find((r) => r.id === id);

  const role: 'freelancer' | 'client' | 'admin' =
    currentUser.role === 'ADMIN'
      ? 'admin'
      : currentUser.role === 'CLIENT'
      ? 'client'
      : 'freelancer';

  if (!review) {
    return (
      <DashboardLayout role={role}>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Review Not Found"
            description="This contract review may have been archived or does not exist."
            actionLabel="Back to Reviews"
            onAction={() =>
              navigate(currentUser.role === 'CLIENT' ? '/client/reviews' : '/freelancer/reviews')
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning" size="sm">
              <Award className="w-3.5 h-3.5 mr-1" /> Verified Contract Review
            </Badge>
            <span className="font-mono text-xs text-slate-400">{review.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {review.projectTitle}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Submitted on {review.createdAt} · {review.reviewerName} ({review.reviewerRole}) → {review.recipientName} ({review.targetRole})
          </p>
        </div>

        <Card className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center gap-2">
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {review.overallRating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-400 font-bold">/ 5.0</span>
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">Overall Score</p>
                <p className="text-[11px] text-slate-500">Weighted across 5 performance metrics</p>
              </div>
            </div>

            <Link to={`/workspace/${review.contractId}`}>
              <Button size="sm" variant="outline">
                Open Project Workspace <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ScoreBar label="Communication" score={review.communicationRating} />
            <ScoreBar label="Work Quality" score={review.workQualityRating} />
            <ScoreBar label="Timeliness" score={review.timelinessRating} />
            <ScoreBar label="Professionalism" score={review.professionalismRating} />
          </div>

          <blockquote className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 italic flex items-start gap-2.5">
            <MessageSquareQuote className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
            <span>&ldquo;{review.feedback}&rdquo;</span>
          </blockquote>
        </Card>
      </div>
    </DashboardLayout>
  );
};
