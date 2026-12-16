import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Sparkles, Terminal } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { AI_TOOLS_CATALOG } from '@/data/publicContent';

export const AiFeaturesHubPage: React.FC = () => {
  const { tool } = useParams<{ tool?: string }>();
  const { isAuthenticated } = useApp();
  const [simulatedSlug, setSimulatedSlug] = useState<string | null>(null);

  const selectedTool = tool ? AI_TOOLS_CATALOG.find((item) => item.slug === tool) : null;

  if (selectedTool) {
    const showPreview = simulatedSlug === selectedTool.slug;

    return (
      <PublicLayout>
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <BackButton />

          <Card className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <Badge variant="primary" size="md">
                  <Sparkles className="w-3.5 h-3.5 mr-1" /> {selectedTool.badge}
                </Badge>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{selectedTool.name}</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{selectedTool.fullDesc}</p>
              </div>
              <Link to={isAuthenticated ? selectedTool.workspaceRoute : '/login'}>
                <Button variant="primary" size="lg">
                  {isAuthenticated ? (
                    <>
                      Launch Workspace Tool <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Sign In to Run Full Tool
                    </>
                  )}
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedTool.benefits.map((benefit) => (
                <div
                  key={benefit}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-400">
                  <Terminal className="w-4 h-4" /> Interactive Public Sandbox Preview
                </div>
                <Button size="sm" variant="secondary" onClick={() => setSimulatedSlug(selectedTool.slug)}>
                  Run Sample Output
                </Button>
              </div>
              <p className="text-xs text-slate-400">
                <span className="font-bold text-white">Sample Input:</span> {selectedTool.sampleInput}
              </p>
              {showPreview && (
                <div className="pt-3 border-t border-slate-800 space-y-2 animate-fadeIn">
                  {selectedTool.sampleOutput.map((line) => (
                    <p key={line} className="text-xs text-emerald-400 font-mono">
                      &gt; {line}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link to="/ai-features" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
                ← View All 11 AI Tools
              </Link>
              {!isAuthenticated && (
                <span className="text-xs text-slate-400">Custom file uploads &amp; saved history require authentication.</span>
              )}
            </div>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <BackButton />

        <div className="text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="primary" size="md">
            <Sparkles className="w-3.5 h-3.5 mr-1" /> SkillBridge Intelligence Suite (11 Engines)
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            AI Tools Built for Precision Hiring &amp; Delivery
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Explore all 11 specialized AI assistants embedded across project scoping, candidate matching, proposal
            writing, financial forecasting, and fraud prevention.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AI_TOOLS_CATALOG.map((item) => (
            <Card key={item.slug} hoverEffect className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="primary" size="sm">{item.badge}</Badge>
                  <Sparkles className="w-4 h-4 text-accent-500" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{item.name}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.shortDesc}
                </p>
                <ul className="space-y-1.5 pt-1">
                  {item.benefits.slice(0, 2).map((b) => (
                    <li key={b} className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Link to={`/ai-features/${item.slug}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    Learn More <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                <Link to={isAuthenticated ? item.workspaceRoute : '/login'}>
                  <Button variant="primary" size="sm">
                    Launch
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};
