import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, FileText } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BLOG_ARTICLES } from '@/data/publicContent';

const RESOURCE_GUIDES = [
  {
    title: 'Client Hiring & Milestone Escrow Playbook',
    summary: 'Step-by-step checklist for defining deliverables, funding escrow milestones, and reviewing submissions.',
    route: '/how-it-works/client',
  },
  {
    title: 'Freelancer Onboarding & AI Profile Optimization Guide',
    summary: 'How to pass resume parsing with a 90+ score, structure portfolio case studies, and sharpen bids.',
    route: '/how-it-works/freelancer',
  },
  {
    title: 'Trust, Safety & Scam Avoidance Handbook',
    summary: 'Security best practices for keeping contracts, chats, files, and milestone payouts safeguarded on-platform.',
    route: '/security',
  },
];

export const BlogResourcesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const isGuidesView = location.pathname === '/resources' || location.pathname === '/guides';

  const article = slug ? BLOG_ARTICLES.find((a) => a.slug === slug) : null;

  if (article) {
    return (
      <PublicLayout>
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <BackButton />
          <Card className="p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm">{article.category}</Badge>
              <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readTime} · {article.publishedAt}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {article.title}
            </h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Written by {article.author}
            </p>
            <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
              {article.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {article.tags.map((tag) => (
                <Badge key={tag} variant="neutral" size="sm">#{tag}</Badge>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <Link to="/blog" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
                ← All Blog Articles
              </Link>
              <Link to="/projects">
                <Button size="sm">Explore Projects</Button>
              </Link>
            </div>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <BackButton />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="primary" size="md">
              <BookOpen className="w-3.5 h-3.5 mr-1" /> Knowledge Hub
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isGuidesView ? 'Platform Guides & Playbooks' : 'SkillBridge Blog & Resources'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Practical articles on AI project scoping, winning proposals, milestone escrow, and engineering leadership.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/blog">
              <Button variant={!isGuidesView ? 'primary' : 'outline'} size="sm">Articles</Button>
            </Link>
            <Link to="/guides">
              <Button variant={isGuidesView ? 'primary' : 'outline'} size="sm">Guides &amp; Resources</Button>
            </Link>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_ARTICLES.map((post) => (
            <Card key={post.slug} hoverEffect className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <Badge variant="primary" size="sm">{post.category}</Badge>
                  <span className="text-slate-400">{post.readTime}</span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {post.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{post.author}</span>
                <Link to={`/blog/${post.slug}`}>
                  <Button variant="outline" size="sm">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </section>

        <section className="space-y-5">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent-500" /> Essential Platform Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RESOURCE_GUIDES.map((guide) => (
              <Card key={guide.title} className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs font-extrabold uppercase tracking-wider">Verified Guide</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{guide.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{guide.summary}</p>
                <Link to={guide.route} className="inline-block pt-1">
                  <Button variant="ghost" size="sm">Open Guide →</Button>
                </Link>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
