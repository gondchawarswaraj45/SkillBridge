import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, GraduationCap, Plus, Trash2 } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const ExperienceEducationStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();

  const addExperience = () => {
    updateFreelancerDraft({
      employments: [
        ...freelancerDraft.employments,
        {
          id: `emp-${Date.now()}`,
          company: '',
          title: '',
          startDate: '',
          endDate: '',
        },
      ],
    });
  };

  const updateExperience = (id: string, field: string, value: string) => {
    updateFreelancerDraft({
      employments: freelancerDraft.employments.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeExperience = (id: string) => {
    updateFreelancerDraft({
      employments: freelancerDraft.employments.filter((item) => item.id !== id),
    });
  };

  const addEducation = () => {
    updateFreelancerDraft({
      educations: [
        ...freelancerDraft.educations,
        {
          id: `edu-${Date.now()}`,
          university: '',
          degree: '',
          certification: '',
        },
      ],
    });
  };

  const updateEducation = (id: string, field: string, value: string) => {
    updateFreelancerDraft({
      educations: freelancerDraft.educations.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeEducation = (id: string) => {
    updateFreelancerDraft({
      educations: freelancerDraft.educations.filter((item) => item.id !== id),
    });
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/freelancer/onboarding/resume');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={4}
      title="Experience & Education"
      subtitle="Add your previous employment history, academic degrees, and industry certifications."
    >
      <form onSubmit={handleContinue} className="space-y-8">
        {/* Previous Employment */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-500" /> Previous Employment
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={addExperience}>
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </Button>
          </div>

          <div className="space-y-4">
            {freelancerDraft.employments.map((emp) => (
              <div
                key={emp.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
              >
                <div className="flex justify-end">
                  {freelancerDraft.employments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExperience(emp.id)}
                      className="text-xs font-bold text-rose-500 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Company"
                    placeholder="Acme Cloud Systems"
                    value={emp.company}
                    onChange={(e) => updateExperience(emp.id, 'company', e.target.value)}
                    required
                  />
                  <Input
                    label="Job Title"
                    placeholder="Senior Software Engineer"
                    value={emp.title}
                    onChange={(e) => updateExperience(emp.id, 'title', e.target.value)}
                    required
                  />
                  <Input
                    label="Start Date"
                    placeholder="2022-01"
                    value={emp.startDate}
                    onChange={(e) => updateExperience(emp.id, 'startDate', e.target.value)}
                    required
                  />
                  <Input
                    label="End Date"
                    placeholder="Present or 2024-12"
                    value={emp.endDate}
                    onChange={(e) => updateExperience(emp.id, 'endDate', e.target.value)}
                    required
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Education & Certifications */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-accent-500" /> Education &amp; Certifications
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={addEducation}>
              <Plus className="w-3.5 h-3.5" /> Add Education
            </Button>
          </div>

          <div className="space-y-4">
            {freelancerDraft.educations.map((edu) => (
              <div
                key={edu.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
              >
                <div className="flex justify-end">
                  {freelancerDraft.educations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="text-xs font-bold text-rose-500 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="University / Institution"
                    placeholder="Pune Institute of Engineering"
                    value={edu.university}
                    onChange={(e) => updateEducation(edu.id, 'university', e.target.value)}
                    required
                  />
                  <Input
                    label="Degree"
                    placeholder="B.E. Computer Science"
                    value={edu.degree}
                    onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                    required
                  />
                  <Input
                    label="Certifications (Optional)"
                    placeholder="AWS Certified / Oracle Java"
                    value={edu.certification}
                    onChange={(e) => updateEducation(edu.id, 'certification', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/skills')}>
            Back to Skills
          </Button>
          <Button type="submit" size="lg">
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
};
