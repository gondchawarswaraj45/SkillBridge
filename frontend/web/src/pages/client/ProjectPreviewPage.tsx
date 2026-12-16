import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, DollarSign, Edit3, Paperclip, Rocket, Save } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { clearProjectWizardDraft, loadProjectWizardDraft } from '@/pages/client/projectDraftStore';

export const ProjectPreviewPage: React.FC = () => {
  const { postJob, updateJob, clientProfile } = useApp();
  const toast = useToast();
  const navigate = useNavigate();

  const draft = loadProjectWizardDraft();
  const skills = Array.from(new Set([...draft.primarySkills, ...draft.secondarySkills]));

  const commit = (status: 'DRAFT' | 'OPEN') => {
    if (!draft.title.trim()) {
      toast.error('Title Missing', 'Return to Edit to enter a project title first.');
      return;
    }
    const payload = {
      title: draft.title.trim(),
      client: clientProfile.companyName || 'Apex Financial Labs',
      clientCountry: clientProfile.location || 'United States',
      clientSpent: '$48,000+ spent',
      clientRating: 4.95,
      budget: `$${draft.budgetMin.toLocaleString()} - $${draft.budgetMax.toLocaleString()}`,
      type: draft.projectType,
      duration: draft.estimatedDuration,
      experience: draft.experienceLevel,
      matchScore: 95,
      description: [draft.overview, draft.objectives, draft.detailedRequirements, draft.expectedOutcomes]
        .filter(Boolean)
        .join('\n\n'),
      objectives: draft.objectives,
      requirements: draft.detailedRequirements,
      expectedOutcomes: draft.expectedOutcomes,
      startDate: draft.startDate,
      deadline: draft.deadline,
      attachments: draft.attachments.map((a) => ({ name: a.name, size: a.size })),
      skills,
      category: draft.category,
    };

    if (draft.editingJobId) {
      updateJob(draft.editingJobId, { ...payload, status });
    } else {
      postJob(payload, status);
    }

    clearProjectWizardDraft();
    navigate('/client/projects');
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <Badge variant="primary" size="sm">Marketplace Listing Preview · {draft.category}</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {draft.title || 'Untitled Project Brief'}
            </h1>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> ${draft.budgetMin.toLocaleString()} – ${draft.budgetMax.toLocaleString()} ({draft.projectType})
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {draft.estimatedDuration} ({draft.experienceLevel})
              </span>
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            <p>{draft.overview || 'No project overview provided yet.'}</p>
            {draft.objectives && (
              <div>
                <h2 className="text-xs font-extrabold uppercase text-slate-500 mb-1">Objectives</h2>
                <p>{draft.objectives}</p>
              </div>
            )}
            {draft.detailedRequirements && (
              <div>
                <h2 className="text-xs font-extrabold uppercase text-slate-500 mb-1">Requirements</h2>
                <p>{draft.detailedRequirements}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <Badge key={s} variant="neutral" size="sm">{s}</Badge>
            ))}
          </div>

          {draft.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {draft.attachments.map((file) => (
                <Badge key={file.id} variant="primary" size="sm">
                  <Paperclip className="w-3 h-3 mr-1" /> {file.name} ({file.size})
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => navigate('/client/projects/new')}>
              <Edit3 className="w-4 h-4" /> Edit
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => commit('DRAFT')}>
                <Save className="w-4 h-4" /> Save Draft
              </Button>
              <Button variant="primary" size="lg" onClick={() => commit('OPEN')}>
                <Rocket className="w-4 h-4" /> Publish
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
