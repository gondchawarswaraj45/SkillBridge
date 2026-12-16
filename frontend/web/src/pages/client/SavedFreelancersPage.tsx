import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkMinus, MessageSquare, Send, Star, Users } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const SavedFreelancersPage: React.FC = () => {
  const { freelancers, jobs, inviteFreelancer } = useApp();
  const { savedFreelancerIds, toggleSavedFreelancer } = usePlatform();
  const navigate = useNavigate();

  const savedTalent = freelancers.filter((f) => savedFreelancerIds.includes(f.id));

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-brand-500" /> Saved Freelancers ({savedTalent.length})
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your shortlisted candidates ready for direct messages, comparisons, or hiring invitations.
            </p>
          </div>
          <div className="flex gap-2">
            {savedTalent.length >= 2 && (
              <Link to={`/client/freelancers/compare?ids=${savedTalent.map((f) => f.id).join(',')}`}>
                <Button variant="outline" size="sm">Compare Saved</Button>
              </Link>
            )}
            <Link to="/client/freelancers">
              <Button variant="primary" size="sm">Find More Freelancers</Button>
            </Link>
          </div>
        </div>

        {savedTalent.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No Saved Freelancers Yet"
            description="Bookmark vetted specialists while searching talent so you can compare and hire them anytime."
            actionLabel="Browse Talent"
            onAction={() => navigate('/client/freelancers')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedTalent.map((f) => (
              <Card key={f.id} hoverEffect className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar name={f.name} size="md" status={f.availability === 'AVAILABLE' ? 'online' : 'busy'} />
                      <div>
                        <Link
                          to={`/client/freelancers/${f.id}`}
                          className="text-base font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                        >
                          {f.name}
                        </Link>
                        <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold">{f.title}</p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">{f.matchScore}%</Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-slate-900 dark:text-white">{f.rateLabel}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-500" /> {f.rating.toFixed(2)} ({f.reviewsCount})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {f.skills.slice(0, 4).map((s) => (
                      <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Link to={`/client/freelancers/${f.id}`}>
                    <Button variant="outline" size="sm" className="w-full">View Profile</Button>
                  </Link>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      inviteFreelancer(f.id, jobs[0]?.title || 'Shortlisted Brief', 'Direct invite from Saved Freelancers.')
                    }
                  >
                    <Send className="w-3.5 h-3.5" /> Hire
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/client/messages')}>
                    <MessageSquare className="w-3.5 h-3.5" /> Contact
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleSavedFreelancer(f.id)}>
                    <BookmarkMinus className="w-3.5 h-3.5 text-rose-500" /> Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
