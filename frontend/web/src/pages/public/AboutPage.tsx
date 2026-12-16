import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ENGINEERING_TEAM } from '@/data/publicContent';

const aboutSections = [
  {
    title: 'Our Mission',
    icon: <Target className="w-5 h-5 text-brand-500" />,
    body: 'Empower skilled professionals and ambitious businesses globally to collaborate seamlessly through transparent matching and milestone-backed payment certainty.',
  },
  {
    title: 'Our Vision',
    icon: <Compass className="w-5 h-5 text-accent-500" />,
    body: 'Become the operating system for high-trust technical contracting where skills are validated objectively and delivery risk approaches zero.',
  },
  {
    title: 'Problem We Solve',
    icon: <ShieldCheck className="w-5 h-5 text-rose-500" />,
    body: 'Traditional freelance boards drown clients in spam bids, expose freelancers to unpaid work, and scatter files, approvals, and chats across five disconnected apps.',
  },
  {
    title: 'Our Solution',
    icon: <Layers className="w-5 h-5 text-emerald-500" />,
    body: 'SkillBridge unifies AI scoping, explainable talent matching, gated milestone escrows, interactive Kanban boards, STOMP chat, and video syncs under one roof.',
  },
  {
    title: 'Why We Created SkillBridge',
    icon: <Award className="w-5 h-5 text-amber-500" />,
    body: 'Our engineering team experienced both sides of remote consulting—unclear client requirements and uncertain payouts—and engineered an end-to-end platform to solve both cleanly.',
  },
  {
    title: 'Technology Behind SkillBridge',
    icon: <Globe className="w-5 h-5 text-blue-500" />,
    body: 'Built on a shared monorepo stack combining React 18, TypeScript, Tailwind CSS, Zod validation contracts, Spring Boot microservices, MySQL/Flyway ledgers, and Expo Mobile.',
  },
];

const coreValues = [
  'Explainable AI Matching Over Opaque Black Boxes',
  'Escrow-First Financial Fairness for Both Sides',
  'Role-Separated Governance & Anti-Fraud Protection',
  'Accessibility, Speed & Light/Dark Workspace Ergonomics',
];

export const AboutPage: React.FC = () => (
  <PublicLayout>
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <BackButton />

      {/* Section 1: About SkillBridge */}
      <section className="text-center space-y-4">
        <Badge variant="primary" size="md">
          <Sparkles className="w-3.5 h-3.5 mr-1" /> About SkillBridge
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Engineering Trust &amp; Precision in Global Freelancing
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
          SkillBridge eliminates opaque hiring algorithms, payment disputes, and fragmented project tools by uniting
          vetted talent, AI project scoping, and escrow workspaces under one cohesive platform.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/register?role=freelancer">
            <Button variant="primary">Join as Freelancer</Button>
          </Link>
          <Link to="/register?role=client">
            <Button variant="secondary">Join as Client</Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline">Contact Us</Button>
          </Link>
        </div>
      </section>

      {/* Sections 2-7: Mission, Vision, Problem, Solution, Origin, Technology */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aboutSections.map((item) => (
          <Card key={item.title} className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              {item.icon}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{item.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
          </Card>
        ))}
      </section>

      {/* Section 8 & 9: Core Values & AI Innovation */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-7 space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Our Core Values</h2>
          <ul className="space-y-3">
            {coreValues.map((value) => (
              <li key={value} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <span>{value}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-7 space-y-4 bg-gradient-to-br from-brand-50/70 to-accent-50/70 dark:from-slate-900 dark:to-slate-800/80">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-brand-500" />
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Innovation</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every workflow integrates specialized intelligence—from AI Resume Analysis and Budget Forecasters to
            automated Meeting Summaries and Scam Detection heuristics—helping both novices and veterans make confident
            decisions fast.
          </p>
          <Link to="/ai-features" className="inline-block">
            <Button variant="primary" size="sm">
              Explore AI Suite
            </Button>
          </Link>
        </Card>
      </section>

      {/* Impact Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="text-center space-y-2 p-6">
          <Users className="w-8 h-8 text-brand-500 mx-auto" />
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">15,000+</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Vetted Global Freelancers</p>
        </Card>
        <Card className="text-center space-y-2 p-6">
          <Globe className="w-8 h-8 text-accent-500 mx-auto" />
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">120+</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Countries Supported</p>
        </Card>
        <Card className="text-center space-y-2 p-6">
          <Award className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">99.4%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">On-Time Milestone Completion</p>
        </Card>
      </section>

      {/* Section 10: Team */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Core Engineering Team
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Built by the SkillBridge Engineering &amp; Product Group
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ENGINEERING_TEAM.map((member) => (
            <Card key={member.name} hoverEffect className="space-y-3 p-6">
              <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white font-extrabold flex items-center justify-center text-sm shadow-soft-sm">
                {member.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{member.name}</h3>
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">{member.role}</p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{member.bio}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  </PublicLayout>
);
