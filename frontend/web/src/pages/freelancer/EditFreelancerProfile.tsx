import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp, FreelancerProfileData } from '@/context/AppContext';
import type { AvailabilityStatus } from '@skillbridge/shared';

export const EditFreelancerProfile: React.FC = () => {
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState<FreelancerProfileData>(() => ({
    ...freelancerProfile,
    experienceHistory: freelancerProfile.experienceHistory?.length
      ? freelancerProfile.experienceHistory
      : [
          {
            id: 'exp-1',
            company: 'CloudScale Technologies',
            title: freelancerProfile.professionalTitle,
            startDate: '2022-04',
            endDate: 'Present',
          },
        ],
    educationHistory: freelancerProfile.educationHistory?.length
      ? freelancerProfile.educationHistory
      : [
          {
            id: 'edu-1',
            university: 'Pune Institute of Engineering',
            degree: 'B.E. Computer Engineering',
            certification: 'AWS Certified Developer',
          },
        ],
  }));

  const [newSkill, setNewSkill] = useState('');

  const addSkill = () => {
    const clean = newSkill.trim();
    if (!clean || form.skills.includes(clean)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const addExpRow = () => {
    setForm((prev) => ({
      ...prev,
      experienceHistory: [
        ...(prev.experienceHistory || []),
        { id: `exp-${Date.now()}`, company: '', title: '', startDate: '', endDate: '' },
      ],
    }));
  };

  const addEduRow = () => {
    setForm((prev) => ({
      ...prev,
      educationHistory: [
        ...(prev.educationHistory || []),
        { id: `edu-${Date.now()}`, university: '', degree: '', certification: '' },
      ],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateFreelancerProfile(form);
    navigate('/freelancer/profile');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Edit Freelancer Profile</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update all personal, skill, employment, education, and social link details.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
              <Input
                label="Professional Title"
                value={form.professionalTitle}
                onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })}
                required
              />
              <Input
                label="Location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <Input
                label="Hourly Rate ($ USD)"
                type="number"
                value={form.hourlyRate}
                onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })}
                required
              />
              <Input
                label="Years of Experience"
                type="number"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                required
              />
              <Select
                label="Availability"
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value as AvailabilityStatus })}
                options={[
                  { label: 'Available for Projects', value: 'AVAILABLE' },
                  { label: 'Busy / Limited Hours', value: 'BUSY' },
                  { label: 'Not Looking Currently', value: 'NOT_LOOKING' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Professional Summary
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                required
              />
            </div>

            {/* Skills */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Verified Stack Skills ({form.skills.length})
              </label>
              <div className="flex flex-wrap gap-2">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-bold border border-brand-200 dark:border-brand-800"
                  >
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  placeholder="Add skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
                <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
            </div>

            {/* Experience */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Experience</label>
                <Button type="button" variant="outline" size="sm" onClick={addExpRow}>
                  <Plus className="w-3.5 h-3.5" /> Add Experience
                </Button>
              </div>
              {(form.experienceHistory || []).map((exp) => (
                <div key={exp.id} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <Input
                    label="Company"
                    value={exp.company}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        experienceHistory: (form.experienceHistory || []).map((row) =>
                          row.id === exp.id ? { ...row, company: e.target.value } : row
                        ),
                      })
                    }
                  />
                  <Input
                    label="Role Title"
                    value={exp.title}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        experienceHistory: (form.experienceHistory || []).map((row) =>
                          row.id === exp.id ? { ...row, title: e.target.value } : row
                        ),
                      })
                    }
                  />
                  <Input
                    label="Start"
                    value={exp.startDate}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        experienceHistory: (form.experienceHistory || []).map((row) =>
                          row.id === exp.id ? { ...row, startDate: e.target.value } : row
                        ),
                      })
                    }
                  />
                  <div className="flex items-end gap-2">
                    <Input
                      label="End"
                      value={exp.endDate}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          experienceHistory: (form.experienceHistory || []).map((row) =>
                            row.id === exp.id ? { ...row, endDate: e.target.value } : row
                          ),
                        })
                      }
                    />
                    {(form.experienceHistory || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            experienceHistory: (form.experienceHistory || []).filter((r) => r.id !== exp.id),
                          })
                        }
                        className="p-2 text-rose-500"
                        aria-label="Delete experience row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Education & Certifications */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Education &amp; Certifications
                </label>
                <Button type="button" variant="outline" size="sm" onClick={addEduRow}>
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </Button>
              </div>
              {(form.educationHistory || []).map((edu) => (
                <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <Input
                    label="University"
                    value={edu.university}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        educationHistory: (form.educationHistory || []).map((row) =>
                          row.id === edu.id ? { ...row, university: e.target.value } : row
                        ),
                      })
                    }
                  />
                  <Input
                    label="Degree"
                    value={edu.degree}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        educationHistory: (form.educationHistory || []).map((row) =>
                          row.id === edu.id ? { ...row, degree: e.target.value } : row
                        ),
                      })
                    }
                  />
                  <Input
                    label="Certification"
                    value={edu.certification}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        educationHistory: (form.educationHistory || []).map((row) =>
                          row.id === edu.id ? { ...row, certification: e.target.value } : row
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="GitHub URL"
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              />
              <Input
                label="LinkedIn URL"
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => navigate('/freelancer/profile')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Save className="w-4 h-4" /> Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
