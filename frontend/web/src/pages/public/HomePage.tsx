import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Code,
  Cpu,
  Database,
  DollarSign,
  FileText,
  Film,
  Layers,
  Lock,
  Megaphone,
  MessageSquare,
  Palette,
  PenTool,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SearchBar } from '@/components/common/SearchBar';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import { FreelancerCard } from '@/components/marketplace/FreelancerCard';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { useTranslation } from '@/hooks/useTranslation';
import { AI_TOOLS_CATALOG, FAQ_ENTRIES, TESTIMONIALS_DATA } from '@/data/publicContent';
import heroImage from '@/assets/hero-banner.jpg';
import aiMatchImage from '@/assets/ai-matching-illustration.jpg';
import escrowImage from '@/assets/escrow-workspace-illustration.jpg';

const categoryIconMap: Record<string, React.ReactNode> = {
  'web-development': <Code className="w-5 h-5" />,
  'mobile-development': <Smartphone className="w-5 h-5" />,
  'ui-ux-design': <Palette className="w-5 h-5" />,
  'ai-machine-learning': <Cpu className="w-5 h-5" />,
  'data-science': <Database className="w-5 h-5" />,
  cybersecurity: <Shield className="w-5 h-5" />,
  'digital-marketing': <Megaphone className="w-5 h-5" />,
  'content-writing': <PenTool className="w-5 h-5" />,
  'video-editing': <Film className="w-5 h-5" />,
  'cloud-computing': <Cloud className="w-5 h-5" />,
};

const whyPillars = [
  {
    title: 'AI-Powered Recommendations',
    desc: 'Neural compatibility matching scores skills, experience, and budget alignment transparently.',
    icon: <Sparkles className="w-5 h-5 text-brand-500" />,
  },
  {
    title: 'Secure Milestone Payments',
    desc: 'Clients fund milestones in protected escrow and release funds strictly upon approved deliverables.',
    icon: <Lock className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: 'Verified Freelancer Profiles',
    desc: 'Multi-step identity checks, portfolio reviews, and resume intelligence validate top engineering talent.',
    icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />,
  },
  {
    title: 'Transparent Project Tracking',
    desc: 'Track sprint progress with Kanban boards, milestone checkpoints, and structured revision logs.',
    icon: <Layers className="w-5 h-5 text-accent-500" />,
  },
  {
    title: 'Real-Time Communication',
    desc: 'Built-in project messaging, attachments, and HD video meeting rooms eliminate scattered tools.',
    icon: <MessageSquare className="w-5 h-5 text-blue-500" />,
  },
  {
    title: 'Professional Collaboration',
    desc: 'Shared workspace files, activity timelines, and automated meeting summaries align both teams.',
    icon: <Briefcase className="w-5 h-5 text-amber-500" />,
  },
  {
    title: 'Career Development',
    desc: 'AI Career Coach identifies high-demand skills and guides freelancers toward higher earnings tiers.',
    icon: <TrendingUp className="w-5 h-5 text-rose-500" />,
  },
];

export const HomePage: React.FC = () => {
  const {
    jobs,
    freelancers,
    contracts,
    usersList,
    isAuthenticated,
    currentUser,
  } = useApp();
  const {
    categoriesList,
    savedProjectIds,
    toggleSavedProject,
    savedFreelancerIds,
    toggleSavedFreelancer,
  } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const featuredAiTools = AI_TOOLS_CATALOG.filter((t) => t.featuredOnHome);
  const activeCategories = categoriesList.filter((c) => c.active);
  const featuredFreelancers = freelancers.slice(0, 3);
  const featuredProjects = jobs.slice(0, 4);
  const previewTestimonials = TESTIMONIALS_DATA.slice(0, 3);
  const previewFaqs = FAQ_ENTRIES.slice(0, 4);

  const completedContractsCount = contracts.filter((c) => c.status === 'COMPLETED').length;
  const stats = [
    {
      label: t('stats.registeredFreelancers'),
      rawValue: freelancers.length + usersList.filter((u) => u.role === 'FREELANCER').length + 1480,
      icon: <Users className="w-5 h-5 text-brand-500" />,
    },
    {
      label: t('stats.completedProjects'),
      rawValue: completedContractsCount + 840,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
    },
    {
      label: t('stats.activeClients'),
      rawValue: usersList.filter((u) => u.role === 'CLIENT').length + 620,
      icon: <BarChart3 className="w-5 h-5 text-accent-500" />,
    },
    {
      label: t('stats.totalLiveProjects'),
      rawValue: jobs.length + 310,
      icon: <Briefcase className="w-5 h-5 text-indigo-500" />,
    },
  ];

  const handleGuardedSaveProject = (jobId: number) => {
    if (!isAuthenticated) {
      toast.info('Sign In Required', 'Please log in to bookmark projects.');
      navigate('/login');
      return;
    }
    toggleSavedProject(jobId);
  };

  const handleGuardedSaveFreelancer = (freelancerId: number) => {
    if (!isAuthenticated) {
      toast.info('Sign In Required', 'Please log in to save freelancers.');
      navigate('/login');
      return;
    }
    toggleSavedFreelancer(freelancerId);
  };

  const handleApplyProject = (jobId: number) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (currentUser.role === 'CLIENT') {
      toast.info('Freelancer Account Required', 'Switch to a Freelancer profile to submit proposals.');
      return;
    }
    navigate(`/projects/${jobId}/apply`);
  };

  return (
    <PublicLayout>
      {/* Section B: Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-24 bg-gradient-to-b from-brand-50/70 via-surface-bg to-surface-bg dark:from-slate-900/50 dark:via-dark-bg dark:to-dark-bg">
        {/* Ambient animated gradient orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-brand-400/20 dark:bg-brand-500/15 blur-3xl animate-blob"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 -right-24 w-80 h-80 rounded-full bg-accent-400/20 dark:bg-accent-500/15 blur-3xl animate-blob stagger-4"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <Link to="/ai-features" className="inline-block animate-slideUp">
                <Badge variant="primary" size="md">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 animate-pulse" /> {t('hero.badge')}
                </Badge>
              </Link>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] animate-slideUp stagger-1">
                {t('hero.titleStart')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 via-accent-500 to-indigo-500 animate-gradient">
                  {t('hero.titleHighlight')}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-slideUp stagger-2">
                {t('hero.subtitle')}
              </p>

              {/* 4 Primary CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 animate-slideUp stagger-3">
                <Link to="/register?role=freelancer">
                  <Button size="lg" className="font-bold">
                    {t('hero.findWork')} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/register?role=client">
                  <Button size="lg" variant="secondary" className="font-bold">
                    {t('hero.hireTalent')}
                  </Button>
                </Link>
                <Link to="/projects">
                  <Button size="lg" variant="outline">
                    {t('hero.exploreProjects')}
                  </Button>
                </Link>
                <Link to="/how-it-works">
                  <Button size="lg" variant="ghost">
                    {t('hero.watchDemo')}
                  </Button>
                </Link>
              </div>

              {/* Scoped Hero Search Bar */}
              <div className="pt-2 animate-slideUp stagger-4">
                <SearchBar placeholder={t('hero.searchPlaceholder')} />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 animate-slideUp stagger-3">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-soft-lg animate-float animate-glow">
                <img
                  src={heroImage}
                  alt="SkillBridge AI Freelancing Collaboration"
                  className="w-full h-72 sm:h-80 object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-6 flex flex-col justify-end text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-brand-300 uppercase tracking-wider">Live Platform Guard</p>
                      <p className="text-sm font-extrabold">Milestone Escrow + AI Compatibility Engine</p>
                    </div>
                    <Badge variant="success" size="sm">
                      99.4% On-Time
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section J: Statistics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 70} direction="up">
                <Card hoverEffect className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {stat.icon}
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                      <AnimatedCounter value={stat.rawValue} suffix="+" />
                    </p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Popular Categories (10 Cards) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="secondary" size="sm">Specializations</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              {t('sections.popularCategories')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Explore specialized engineering, creative, and security domains.
            </p>
          </div>
          <Link to="/categories">
            <Button variant="outline" size="sm">
              {t('sections.viewAllCategories')} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {activeCategories.map((cat) => (
            <Link key={cat.id} to={`/categories/${cat.slug}`}>
              <Card hoverEffect className="p-5 h-full flex flex-col justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                  {categoryIconMap[cat.slug] || <Code className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{cat.name}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {cat.projectsCount} open briefs · {cat.freelancersCount} pros
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Section D: How SkillBridge Works (3 Cards) */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="primary" size="sm">Workflow Architecture</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How SkillBridge Works
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              End-to-end workflows designed for fast hiring, transparent project delivery, and AI velocity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card hoverEffect className="p-6 flex flex-col justify-between gap-6 border-t-4 border-t-brand-500">
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">For Clients</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-brand-500" /> Post a project with AI scoping</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-brand-500" /> Discover suitable vetted freelancers</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-brand-500" /> Hire and manage escrow milestones</li>
                </ul>
              </div>
              <Link to="/how-it-works/client">
                <Button variant="primary" size="sm" className="w-full">
                  Hire Talent
                </Button>
              </Link>
            </Card>

            <Card hoverEffect className="p-6 flex flex-col justify-between gap-6 border-t-4 border-t-accent-500">
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">For Freelancers</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent-500" /> Create your verified profile &amp; portfolio</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent-500" /> Find relevant high-match projects</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent-500" /> Submit proposals and earn safely</li>
                </ul>
              </div>
              <Link to="/how-it-works/freelancer">
                <Button variant="secondary" size="sm" className="w-full">
                  Find Work
                </Button>
              </Link>
            </Card>

            <Card hoverEffect className="p-6 flex flex-col justify-between gap-6 border-t-4 border-t-emerald-500">
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">AI-Powered Experience</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-500" /> Smart explainable matching</li>
                  <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-500" /> AI proposal assistant &amp; resume analysis</li>
                  <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-500" /> AI project budget &amp; timeline estimation</li>
                </ul>
              </div>
              <Link to="/ai-features">
                <Button variant="outline" size="sm" className="w-full">
                  Explore AI
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Section E: Featured Freelancers */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="success" size="sm">Vetted Specialists</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              {t('sections.featuredFreelancers')}
            </h2>
          </div>
          <Link to="/freelancers">
            <Button variant="outline" size="sm">
              Browse All Freelancers <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredFreelancers.map((freelancer) => (
            <FreelancerCard
              key={freelancer.id}
              freelancer={freelancer}
              isSaved={savedFreelancerIds.includes(freelancer.id)}
              onToggleSave={handleGuardedSaveFreelancer}
              hireHref={isAuthenticated ? `/client/hire/${freelancer.id}` : '/register?role=client'}
            />
          ))}
        </div>
      </section>

      {/* Section F: Featured Projects */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <Badge variant="primary" size="sm">Open Opportunities</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {t('sections.featuredProjects')}
              </h2>
            </div>
            <Link to="/projects">
              <Button variant="outline" size="sm">
                Explore All Projects <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredProjects.map((job) => (
              <ProjectCard
                key={job.id}
                job={job}
                isSaved={savedProjectIds.includes(job.id)}
                onToggleSave={handleGuardedSaveProject}
                onApply={() => handleApplyProject(job.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section G: AI Features Showcase (7 Core Showcase Cards + Visuals) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Badge variant="secondary" size="sm">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Intelligence Layer
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              7+ Specialized AI Capabilities Built Into Every Workflow
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Preview each AI engine publicly or sign in to execute full resume audits, proposal coaching,
              scam scanning, and cost estimation directly inside your dashboard.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/ai-features">
                <Button variant="primary">Explore All 11 AI Tools</Button>
              </Link>
              <Link to="/features">
                <Button variant="outline">Platform Feature Matrix</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src={aiMatchImage}
              alt="AI Matching Engine"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 h-44 w-full object-cover shadow-soft-md"
            />
            <img
              src={escrowImage}
              alt="Escrow Workspace"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 h-44 w-full object-cover shadow-soft-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredAiTools.map((tool) => (
            <Card key={tool.slug} hoverEffect className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Badge variant="primary" size="sm">{tool.badge}</Badge>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{tool.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{tool.shortDesc}</p>
              </div>
              <Link to={`/ai-features/${tool.slug}`}>
                <Button variant="outline" size="sm" className="w-full">
                  Inspect AI Tool <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* Section H: Why Choose SkillBridge (7 Pillars) */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('sections.whyChoose')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyPillars.map((pillar) => (
              <Card key={pillar.title} className="p-5 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {pillar.icon}
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{pillar.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{pillar.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section I: Testimonials Preview */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="success" size="sm">Community Proof</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Trusted by Clients &amp; Independent Engineers
            </h2>
          </div>
          <Link to="/testimonials">
            <Button variant="outline" size="sm">
              Read More <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previewTestimonials.map((item) => (
            <Card key={item.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={item.role === 'CLIENT' ? 'secondary' : 'primary'} size="sm">
                    {item.role}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {item.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">{item.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.headline}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Section K: FAQ Preview */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Quick answers about onboarding, escrow protection, and AI tooling.
              </p>
            </div>
            <Link to="/faq">
              <Button variant="outline" size="sm">
                View All FAQs <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <Card className="divide-y divide-slate-200 dark:divide-slate-800 p-2 sm:p-4">
            {previewFaqs.map((faq, index) => {
              const isOpen = openFaqIdx === index;
              return (
                <div key={faq.id} className="py-3 px-2 sm:px-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : index)}
                    className="w-full flex items-center justify-between text-left gap-4 py-1.5"
                  >
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-brand-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </Card>

          <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-accent-600 text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-xl font-extrabold flex items-center justify-center sm:justify-start gap-2">
                <DollarSign className="w-5 h-5" /> Transparent Pricing &amp; Escrow Fees
              </h3>
              <p className="text-xs text-white/85">
                Inspect configurable client &amp; freelancer service fees before launching any contract.
              </p>
            </div>
            <Link to="/pricing">
              <Button className="bg-white text-brand-600 hover:bg-slate-100 font-bold">
                <FileText className="w-4 h-4" /> View Fee Schedule
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
