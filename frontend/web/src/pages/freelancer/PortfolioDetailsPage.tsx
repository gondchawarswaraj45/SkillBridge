import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, Edit3, ExternalLink, Github, Image as ImageIcon, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const PortfolioDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const project = freelancerProfile.portfolio.find((p) => p.id === id) || freelancerProfile.portfolio[0];

  if (!project) {
    return (
      <DashboardLayout role="freelancer">
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">Portfolio Project Not Found</p>
          <Link to="/freelancer/portfolio">
            <Button>Back to Portfolio</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton />
          <div className="flex gap-2">
            <Link to={`/freelancer/portfolio/${project.id}/edit`}>
              <Button variant="outline" size="sm">
                <Edit3 className="w-3.5 h-3.5" /> Edit Project
              </Button>
            </Link>
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={project.status === 'DRAFT' ? 'warning' : 'success'} size="sm">
                {project.status || 'PUBLISHED'}
              </Badge>
              {project.category && <Badge variant="primary" size="sm">{project.category}</Badge>}
              {(project.startDate || project.endDate) && (
                <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {project.startDate || '2026'} – {project.endDate || 'Present'}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{project.title}</h1>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Case Study Description
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </div>

          {project.contribution && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">Your Contribution</p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{project.contribution}</p>
            </div>
          )}

          {project.technologies && project.technologies.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Technologies
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((t) => (
                  <Badge key={t} variant="primary" size="sm">{t}</Badge>
                ))}
              </div>
            </div>
          )}

          {project.screenshotName && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200">
              <ImageIcon className="w-4 h-4 text-brand-500" /> Screenshot Attachment: {project.screenshotName}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm">
                  <Github className="w-4 h-4" /> View Repository
                </Button>
              </a>
            )}
            {(project.liveUrl || project.url) && (
              <a href={project.liveUrl || project.url} target="_blank" rel="noreferrer">
                <Button variant="primary" size="sm">
                  Live Project Demo <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </a>
            )}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete Portfolio Project?"
        description="This action permanently deletes this project entry from your portfolio."
        confirmLabel="Delete"
        variant="danger"
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          updateFreelancerProfile({
            portfolio: freelancerProfile.portfolio.filter((p) => p.id !== project.id),
          });
          toast.info('Project Removed', `Deleted "${project.title}".`);
          navigate('/freelancer/portfolio');
        }}
      />
    </DashboardLayout>
  );
};
