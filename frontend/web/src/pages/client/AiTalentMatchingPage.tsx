import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, GitCompare, MessageSquare, Send, Sparkles, Star } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const AiTalentMatchingPage: React.FC = () => {
  const { freelancers, inviteFreelancer } = useApp();
  const { savedFreelancerIds, toggleSavedFreelancer, logAiRun } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const [description, setDescription] = useState(
    'Build a multi-tenant React + Spring Boot SaaS dashboard with role-based auth and Stripe milestone escrows.'
  );
  const [skillsInput, setSkillsInput] = useState('React, TypeScript, Java, Spring Boot, MySQL');
  const [budget, setBudget] = useState('6000');
  const [experienceLevel, setExperienceLevel] = useState('Expert');
  const [deadline, setDeadline] = useState('6 weeks');
  const [compareSelection, setCompareSelection] = useState<number[]>([]);

  const ranked = useMemo(() => {
    const reqSkills = skillsInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    return [...freelancers]
      .map((f) => {
        const lowerSkills = f.skills.map((s) => s.toLowerCase());
        const overlap = reqSkills.filter((r) => lowerSkills.some((fs) => fs.includes(r) || r.includes(fs))).length;
        const skillRatio = Math.round((overlap / Math.max(1, reqSkills.length)) * 100);
        const expBonus = experienceLevel === 'Expert' && f.experienceYears >= 5 ? 95 : 84;
        const score = Math.min(99, Math.max(f.matchScore, Math.round(skillRatio * 0.6 + expBonus * 0.4)));
        return { freelancer: f, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [freelancers, skillsInput, experienceLevel]);

  const handleRunMatch = (e: React.FormEvent) => {
    e.preventDefault();
    logAiRun({
      toolName: 'AI Talent Matching',
      route: '/client/ai/talent-matching',
      inputSummary: `Skills: ${skillsInput} · Budget $${budget}`,
      score: ranked[0]?.score || 94,
      outputSummary: `Top match: ${ranked[0]?.freelancer.name || 'Candidate'} (${ranked[0]?.score || 94}% compatibility).`,
    });
    toast.success('AI Talent Match Updated', `Ranked ${ranked.length} vetted candidates.`);
  };

  const toggleCompare = (id: number) => {
    setCompareSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  return (
    <DashboardLayout role="client">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-accent-500" /> AI Talent Matching
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Analyze project scope, stack, budget, and experience needs to score candidate fit.
            </p>
          </div>
          {compareSelection.length >= 2 && (
            <Link to={`/client/freelancers/compare?ids=${compareSelection.join(',')}`}>
              <Button variant="primary" size="sm">
                <GitCompare className="w-4 h-4" /> Compare Selected ({compareSelection.length})
              </Button>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-4 p-6">
            <form onSubmit={handleRunMatch} className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Brief Parameters</h2>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  required
                />
              </div>
              <Input
                label="Required Skills (comma separated)"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Budget ($ USD)" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} />
                <Input label="Deadline" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <Select
                label="Experience Level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                options={[
                  { label: 'Entry Level', value: 'Entry' },
                  { label: 'Intermediate', value: 'Intermediate' },
                  { label: 'Expert / Principal', value: 'Expert' },
                ]}
              />
              <Button type="submit" variant="primary" className="w-full">
                <Sparkles className="w-4 h-4" /> Match Freelancers with AI
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-8 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Ranked AI Candidate Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-extrabold">
                  <tr>
                    <th className="py-2.5 pr-3">Freelancer</th>
                    <th className="py-2.5 px-3">Skill Match</th>
                    <th className="py-2.5 px-3">Experience</th>
                    <th className="py-2.5 px-3">Rating</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ranked.map(({ freelancer: f, score }) => {
                    const isSaved = savedFreelancerIds.includes(f.id);
                    const isCompared = compareSelection.includes(f.id);
                    return (
                      <tr key={f.id}>
                        <td className="py-3.5 pr-3">
                          <Link
                            to={`/client/freelancers/${f.id}`}
                            className="font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                          >
                            {f.name}
                          </Link>
                          <p className="text-[11px] text-slate-400">
                            {f.title} · {f.rateLabel}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          <Badge variant={score >= 90 ? 'success' : 'primary'} size="sm">{score}%</Badge>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-700 dark:text-slate-200">
                          {f.experienceYears} years
                        </td>
                        <td className="py-3.5 px-3 font-bold text-amber-500">
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-500" /> {f.rating.toFixed(1)}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant={isCompared ? 'secondary' : 'outline'}
                              onClick={() => toggleCompare(f.id)}
                            >
                              {isCompared ? 'Selected' : 'Compare'}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => toggleSavedFreelancer(f.id)}>
                              <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current text-brand-500' : ''}`} />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => navigate('/client/messages')}>
                              <MessageSquare className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => inviteFreelancer(f.id, description.slice(0, 45), description)}
                            >
                              <Send className="w-3 h-3" /> Hire
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
