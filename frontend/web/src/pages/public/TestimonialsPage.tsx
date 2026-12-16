import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Quote, Star } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Avatar } from '@/components/ui/Avatar';
import { TESTIMONIALS_DATA } from '@/data/publicContent';

export const TestimonialsPage: React.FC = () => {
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'CLIENT' | 'FREELANCER'>('ALL');

  const items = TESTIMONIALS_DATA.filter(
    (item) => roleFilter === 'ALL' || item.role === roleFilter
  );

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <BackButton />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="success" size="md">Verified Community Feedback</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Client &amp; Freelancer Testimonials
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Read real delivery experiences across AI talent matching, milestone escrow custody, and team collaboration.
          </p>
        </div>

        <div className="flex justify-center">
          <Tabs
            activeId={roleFilter}
            onChange={(id) => setRoleFilter(id as 'ALL' | 'CLIENT' | 'FREELANCER')}
            items={[
              { id: 'ALL', label: 'All Reviews', count: TESTIMONIALS_DATA.length },
              {
                id: 'CLIENT',
                label: 'Clients',
                count: TESTIMONIALS_DATA.filter((i) => i.role === 'CLIENT').length,
              },
              {
                id: 'FREELANCER',
                label: 'Freelancers',
                count: TESTIMONIALS_DATA.filter((i) => i.role === 'FREELANCER').length,
              },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card key={item.id} hoverEffect className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant={item.role === 'CLIENT' ? 'secondary' : 'primary'} size="sm">
                    {item.role}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {item.rating.toFixed(2)}
                  </span>
                </div>
                <Quote className="w-5 h-5 text-brand-400/70" />
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <Avatar name={item.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{item.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.headline}</p>
                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400">
                    {item.projectCategory}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link to="/register">
            <Button variant="primary" size="lg">Join SkillBridge Community</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};
