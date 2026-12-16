import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FileCheck,
  FileText,
  FolderGit2,
  History,
  Layers,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePlatform } from '@/context/PlatformContext';

const CAREER_AI_TOOLS = [
  {
    title: 'Resume Analyzer',
    route: '/freelancer/ai/resume-analyzer',
    badge: 'CV Score & ATS',
    description: 'Audit ATS readiness, extracted keywords, formatting clarity, and impact bullets.',
    icon: <FileCheck className="w-5 h-5 text-brand-500" />,
  },
  {
    title: 'Portfolio Analyzer',
    route: '/freelancer/ai/portfolio-analyzer',
    badge: 'Project Proof',
    description: 'Evaluate technical complexity, case-study presentation, and missing domain proof.',
    icon: <FolderGit2 className="w-5 h-5 text-indigo-500" />,
  },
  {
    title: 'Proposal Assistant',
    route: '/freelancer/ai/proposal-assistant',
    badge: 'Bid Coach',
    description: 'Generate, polish, price-check, and align proposals directly to open client briefs.',
    icon: <FileText className="w-5 h-5 text-blue-500" />,
  },
  {
    title: 'Career Coach',
    route: '/freelancer/ai/career-coach',
    badge: 'Roadmap & Prep',
    description: 'Build a structured rate-growth roadmap, interview prep prompts, and learning strategy.',
    icon: <Compass className="w-5 h-5 text-purple-500" />,
  },
  {
    title: 'Skill Gap Analyzer',
    route: '/freelancer/ai/skill-gap',
    badge: 'Market Benchmark',
    description: 'Compare your live skills against enterprise project requirements to close gaps.',
    icon: <Layers className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: 'Project Recommendations',
    route: '/freelancer/recommendations',
    badge: 'Neural Matching',
    description: 'View ranked match percentages computed against your stack, experience, and rate.',
    icon: <Target className="w-5 h-5 text-amber-500" />,
  },
  {
    title: 'Profile Optimizer',
    route: '/freelancer/ai/profile-optimizer',
    badge: 'One-Click Polish',
    description: 'Optimize your headline, bio summary, and skill tags to improve search discovery.',
    icon: <Wand2 className="w-5 h-5 text-accent-500" />,
  },
];

export const AiCareerCenterPage: React.FC = () => {
  const { aiHistory } = usePlatform();

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-accent-500" /> AI Career Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Centralized AI workspace for optimizing resumes, portfolios, bids, and long-term rate growth.
            </p>
          </div>
          <Link to="/freelancer/ai/history">
            <Button variant="outline">
              <History className="w-4 h-4" /> AI History ({aiHistory.length})
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAREER_AI_TOOLS.map((tool) => (
            <Card key={tool.route} hoverEffect className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {tool.icon}
                  </div>
                  <Badge variant="primary" size="sm">{tool.badge}</Badge>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tool.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tool.description}
                </p>
              </div>
              <Link to={tool.route}>
                <Button variant="primary" size="sm" className="w-full">
                  Launch {tool.title} <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
