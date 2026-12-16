import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Eye, FolderGit2, Plus, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const PortfolioManagementPage: React.FC = () => {
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const toast = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteId) return;
    updateFreelancerProfile({
      portfolio: freelancerProfile.portfolio.filter((p) => p.id !== deleteId),
    });
    toast.info('Project Deleted', 'Removed project from your public portfolio.');
    setDeleteId(null);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Portfolio Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Curate verified case studies, GitHub repositories, and architectural artifacts.
            </p>
          </div>
          <Link to="/freelancer/portfolio/new">
            <Button variant="primary">
              <Plus className="w-4 h-4" /> Add Project
            </Button>
          </Link>
        </div>

        {freelancerProfile.portfolio.length === 0 ? (
          <EmptyState
            icon={<FolderGit2 className="w-6 h-6" />}
            title="Your Portfolio is Empty"
            description="Publish verified production engineering projects and design case studies to increase client shortlist rates."
            actionLabel="Add First Project"
            onAction={() => {
              window.location.href = '/freelancer/portfolio/new';
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {freelancerProfile.portfolio.map((item) => (
              <Card key={item.id} hoverEffect className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.status === 'DRAFT' ? 'warning' : 'success'} size="sm">
                      {item.status || 'PUBLISHED'}
                    </Badge>
                    {item.category && <Badge variant="neutral" size="sm">{item.category}</Badge>}
                  </div>
                  <Link
                    to={`/freelancer/portfolio/${item.id}`}
                    className="block text-lg font-extrabold text-slate-900 dark:text-white hover:text-brand-500"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                  {item.technologies && item.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.technologies.slice(0, 4).map((tech) => (
                        <Badge key={tech} variant="primary" size="sm">{tech}</Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/freelancer/portfolio/${item.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="w-3.5 h-3.5" /> Preview Project
                      </Button>
                    </Link>
                    <Link to={`/freelancer/portfolio/${item.id}/edit`}>
                      <Button variant="secondary" size="sm">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setDeleteId(item.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  {(item.liveUrl || item.url) && (
                    <a
                      href={item.liveUrl || item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-500 hover:underline"
                    >
                      Open External Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Portfolio Project?"
        description="This case study will be removed from your profile and proposal previews."
        confirmLabel="Delete Project"
        variant="danger"
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </DashboardLayout>
  );
};
