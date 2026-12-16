import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';

export const AiRecommendationsPage: React.FC = () => {
  const { jobs, freelancerProfile } = useApp();

  const rankedProjects = useMemo(() => {
    const profileSkillsLower = freelancerProfile.skills.map((s) => s.toLowerCase());

    return [...jobs]
      .map((job) => {
        const overlappingSkills = job.skills.filter((s) =>
          profileSkillsLower.includes(s.toLowerCase())
        );
        const skillFactor = Math.round((overlappingSkills.length / Math.max(1, job.skills.length)) * 100);
        const experienceFactor = freelancerProfile.experienceYears >= 5 ? 96 : 82;
        const portfolioFactor = freelancerProfile.portfolio.length > 0 ? 92 : 70;
        const availabilityBoost = freelancerProfile.availability === 'AVAILABLE' ? 98 : 75;
        const computedScore = Math.min(
          98,
          Math.max(
            job.matchScore,
            Math.round(skillFactor * 0.45 + experienceFactor * 0.25 + portfolioFactor * 0.15 + availabilityBoost * 0.15)
          )
        );

        return {
          job,
          overlappingSkills,
          skillFactor,
          experienceFactor,
          portfolioFactor,
          computedScore,
        };
      })
      .sort((a, b) => b.computedScore - a.computedScore);
  }, [jobs, freelancerProfile]);

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-accent-500" /> AI Project Recommendations
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Ranked dynamically using your skills ({freelancerProfile.skills.slice(0, 4).join(', ')}),{' '}
              {freelancerProfile.experienceYears} yrs experience, portfolio proof, and ${freelancerProfile.hourlyRate}/hr rate.
            </p>
          </div>
          <Link to="/freelancer/jobs">
            <Button variant="outline" size="sm">Browse All Projects</Button>
          </Link>
        </div>

        {/* Compatibility Summary Table */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Explicit AI Compatibility Breakdown Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-extrabold">
                <tr>
                  <th className="py-2.5 pr-4">Project Brief</th>
                  <th className="py-2.5 px-3">Overall Match</th>
                  <th className="py-2.5 px-3">Matched Skills</th>
                  <th className="py-2.5 px-3">Experience Fit</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rankedProjects.map(({ job, computedScore, overlappingSkills, experienceFactor }) => (
                  <tr key={job.id}>
                    <td className="py-3 pr-4">
                      <p className="font-extrabold text-slate-900 dark:text-white">{job.title}</p>
                      <p className="text-[11px] text-slate-400">{job.category} · {job.budget}</p>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={computedScore >= 90 ? 'success' : 'primary'} size="sm">
                        {computedScore}% Match
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      {overlappingSkills.length > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {overlappingSkills.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-400">Adjacent Stack</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-700 dark:text-slate-200">{experienceFactor}%</td>
                    <td className="py-3 pl-3 text-right">
                      <Link to={`/freelancer/jobs/${job.id}/apply`}>
                        <Button size="sm" variant="primary">
                          Apply <ArrowRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
