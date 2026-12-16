import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, HelpCircle, Search } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { FAQ_ENTRIES } from '@/data/publicContent';

const FAQ_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'General Questions', label: 'General Questions' },
  { id: 'Client Questions', label: 'Client Questions' },
  { id: 'Freelancer Questions', label: 'Freelancer Questions' },
  { id: 'Payments', label: 'Payments' },
  { id: 'AI Features', label: 'AI Features' },
  { id: 'Account Security', label: 'Account Security' },
];

export const FaqPage: React.FC = () => {
  const location = useLocation();
  const isPortal =
    location.pathname.startsWith('/client') || location.pathname.startsWith('/freelancer');
  const portalRole: 'client' | 'freelancer' = location.pathname.startsWith('/client')
    ? 'client'
    : 'freelancer';
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(FAQ_ENTRIES[0]?.id || null);

  const filteredFaqs = FAQ_ENTRIES.filter((entry) => {
    const matchesCat = activeCategory === 'ALL' || entry.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q || entry.question.toLowerCase().includes(q) || entry.answer.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const body = (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      <BackButton />

        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center mx-auto">
            <HelpCircle className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Browse answers across general accounts, client workflows, freelancer proposals, escrow payments, AI tools,
            and platform security.
          </p>
        </div>

        <div className="relative max-w-lg mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQ topics..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex justify-center">
          <Tabs items={FAQ_TABS} activeId={activeCategory} onChange={setActiveCategory} />
        </div>

        {filteredFaqs.length === 0 ? (
          <EmptyState
            title="No FAQ matches found"
            description="Try selecting All Categories or clearing your search filter."
            actionLabel="Show All FAQs"
            onAction={() => {
              setActiveCategory('ALL');
              setSearchQuery('');
            }}
          />
        ) : (
          <Card className="divide-y divide-slate-200 dark:divide-slate-800 p-2 sm:p-4">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-3 px-2 sm:px-4">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between text-left gap-4 py-2"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-500 block">
                        {item.category}
                      </span>
                      <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        {item.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-brand-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 pb-1">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </Card>
        )}

        <div className="text-center flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/contact">
            <Button variant="primary">Still Need Help? Contact Us</Button>
          </Link>
          {!isPortal && (
            <Link to="/register">
              <Button variant="outline">Get Started Free</Button>
            </Link>
          )}
        </div>
      </div>
  );

  if (isPortal) {
    return <DashboardLayout role={portalRole}>{body}</DashboardLayout>;
  }

  return <PublicLayout>{body}</PublicLayout>;
};
