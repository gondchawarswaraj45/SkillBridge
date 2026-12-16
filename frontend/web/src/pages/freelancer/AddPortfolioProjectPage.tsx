import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Rocket, Save } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { FileUpload, UploadedFileItem } from '@/components/ui/FileUpload';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp, PortfolioItemRecord } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';

export const AddPortfolioProjectPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const { categoriesList } = usePlatform();
  const toast = useToast();

  const existingItem = id ? freelancerProfile.portfolio.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existingItem);

  const [title, setTitle] = useState(existingItem?.title || '');
  const [description, setDescription] = useState(existingItem?.description || '');
  const [category, setCategory] = useState(existingItem?.category || 'Web Development');
  const [technologiesText, setTechnologiesText] = useState(
    existingItem?.technologies?.join(', ') || 'React, TypeScript, Spring Boot, MySQL'
  );
  const [githubUrl, setGithubUrl] = useState(existingItem?.githubUrl || 'https://github.com/skillbridge/project');
  const [liveUrl, setLiveUrl] = useState(existingItem?.liveUrl || existingItem?.url || 'https://demo.skillbridge.dev');
  const [startDate, setStartDate] = useState(existingItem?.startDate || '2026-01');
  const [endDate, setEndDate] = useState(existingItem?.endDate || '2026-04');
  const [contribution, setContribution] = useState(
    existingItem?.contribution || 'System architecture, frontend UI modules, and backend API security'
  );
  const [screenshots, setScreenshots] = useState<UploadedFileItem[]>(() =>
    existingItem?.screenshotName
      ? [{ id: 'sc-1', name: existingItem.screenshotName, size: '640 KB', type: 'image/png' }]
      : []
  );

  const savePortfolio = (status: 'DRAFT' | 'PUBLISHED') => {
    if (!title.trim() || !description.trim()) {
      toast.error('Required Fields Missing', 'Please enter a project title and description.');
      return;
    }

    const record: PortfolioItemRecord = {
      id: existingItem?.id || `pf-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      url: liveUrl.trim() || githubUrl.trim() || 'https://skillbridge.dev',
      category,
      technologies: technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      screenshotName: screenshots[0]?.name || existingItem?.screenshotName,
      githubUrl: githubUrl.trim(),
      liveUrl: liveUrl.trim(),
      startDate,
      endDate,
      contribution: contribution.trim(),
      status,
    };

    const nextPortfolio = isEdit
      ? freelancerProfile.portfolio.map((p) => (p.id === record.id ? record : p))
      : [record, ...freelancerProfile.portfolio];

    updateFreelancerProfile({ portfolio: nextPortfolio });
    toast.success(
      status === 'PUBLISHED' ? 'Portfolio Project Published' : 'Portfolio Draft Saved',
      `"${record.title}" has been ${isEdit ? 'updated' : 'added'}.`
    );
    navigate('/freelancer/portfolio');
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {isEdit ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Document production deliverables, repositories, live links, and personal contributions.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePortfolio('PUBLISHED');
            }}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Project Title"
                placeholder="e.g. Enterprise FinTech Analytics Portal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoriesList.map((c) => ({ label: c.name, value: c.name }))}
              />
              <Input
                label="GitHub Repository URL"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
              />
              <Input
                label="Live Demo URL"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
              />
              <Input
                label="Start Date"
                type="month"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="End Date"
                type="month"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <Input
              label="Technologies Used (comma separated)"
              value={technologiesText}
              onChange={(e) => setTechnologiesText(e.target.value)}
              required
            />

            <Input
              label="Your Specific Contribution"
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Project Description &amp; Outcomes
              </label>
              <textarea
                rows={4}
                placeholder="Describe technical constraints, architecture choices, and measurable metrics..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                required
              />
            </div>

            <FileUpload
              label="Project Screenshots"
              accept="image/*"
              files={screenshots}
              onChange={setScreenshots}
              helperText="Upload PNG, JPG, or WebP screenshots showcasing your UI or architecture"
            />

            <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => savePortfolio('DRAFT')}>
                <Save className="w-4 h-4" /> Save Project Draft
              </Button>
              <Button type="submit" variant="primary" size="lg">
                <Rocket className="w-4 h-4" /> Publish Project
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
