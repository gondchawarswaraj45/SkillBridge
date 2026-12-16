import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Search, Eye, Edit3, CheckCircle2, Flag, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useApp, Job } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminProjectsPage: React.FC = () => {
  const location = useLocation();
  const { currentUser, jobs, updateJob, moderateJob, deleteJob, securityReports } = useApp();
  const { addAuditLog } = usePlatform();

  const isModerationMode = location.pathname.includes('project-moderation');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Job['status']>(
    isModerationMode ? 'DISPUTED' : 'ALL'
  );
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBudget, setEditBudget] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);

  const reportedProjectNames = useMemo(
    () =>
      new Set(
        securityReports
          .filter((r) => r.targetType === 'PROJECT')
          .map((r) => r.targetName.toLowerCase())
      ),
    [securityReports]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return jobs.filter((j) => {
      const matchesQuery =
        j.title.toLowerCase().includes(q) ||
        j.client.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q);
      if (isModerationMode && statusFilter === 'DISPUTED') {
        const isFlagged =
          j.status === 'DISPUTED' ||
          j.status === 'CANCELLED' ||
          reportedProjectNames.has(j.title.toLowerCase());
        return matchesQuery && isFlagged;
      }
      const matchesStatus = statusFilter === 'ALL' || j.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [jobs, search, statusFilter, isModerationMode, reportedProjectNames]);

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    updateJob(editingJob.id, {
      title: editTitle.trim() || editingJob.title,
      budget: editBudget.trim() || editingJob.budget,
    });
    addAuditLog(currentUser.name, 'PROJECT_EDITED', `JOB-${editingJob.id}`, `Edited "${editTitle.trim()}".`);
    setEditingJob(null);
  };

  const handleModerate = (job: Job, nextStatus: Job['status']) => {
    moderateJob(job.id, nextStatus);
    addAuditLog(
      currentUser.name,
      `PROJECT_${nextStatus}`,
      `JOB-${job.id}`,
      `Moderated "${job.title}" -> ${nextStatus}.`
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteJob(deleteTarget.id);
    addAuditLog(
      currentUser.name,
      'PROJECT_DELETED',
      `JOB-${deleteTarget.id}`,
      `Removed project listing "${deleteTarget.title}".`
    );
    setDeleteTarget(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-brand-500" />{' '}
              {isModerationMode ? 'Project Moderation Queue' : 'All Platform Projects'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect marketplace project listings, approve moderated specs, flag risk briefs, or remove non-compliant jobs.
            </p>
          </div>
          <Link to={isModerationMode ? '/admin/projects' : '/admin/project-moderation'}>
            <Button size="sm" variant="outline">
              {isModerationMode ? 'View All Projects' : 'Moderation Queue'}
            </Button>
          </Link>
        </div>

        <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search project, client, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['ALL', 'OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED'] as const).map((tab) => (
              <Button
                key={tab}
                size="sm"
                variant={statusFilter === tab ? 'primary' : 'outline'}
                onClick={() => setStatusFilter(tab)}
              >
                {tab.replace(/_/g, ' ')}
              </Button>
            ))}
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4">Project Title</th>
                  <th className="px-5 py-4">Client</th>
                  <th className="px-5 py-4">Budget</th>
                  <th className="px-5 py-4">Proposals</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{job.title}</p>
                      <span className="text-[11px] text-slate-400">{job.category}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{job.client}</td>
                    <td className="px-5 py-4 font-bold text-brand-600 dark:text-brand-400">{job.budget}</td>
                    <td className="px-5 py-4 font-semibold">{job.proposalsCount}</td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          job.status === 'OPEN' || job.status === 'COMPLETED'
                            ? 'success'
                            : job.status === 'DISPUTED' || job.status === 'CANCELLED'
                            ? 'danger'
                            : 'primary'
                        }
                        size="sm"
                      >
                        {job.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/admin/projects/${job.id}`}>
                          <Button size="sm" variant="outline" title="View Project">
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingJob(job);
                            setEditTitle(job.title);
                            setEditBudget(job.budget);
                          }}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => handleModerate(job, 'OPEN')}
                          title="Approve Project"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleModerate(job, 'DISPUTED')}
                          title="Flag Project"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setDeleteTarget(job)} title="Remove">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {editingJob && (
        <Modal isOpen={!!editingJob} onClose={() => setEditingJob(null)} title={`Edit Project #${editingJob.id}`}>
          <form onSubmit={handleEditSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Project Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Budget Label</label>
              <input
                type="text"
                value={editBudget}
                onChange={(e) => setEditBudget(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingJob(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Project</Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Remove Project Listing"
          description={`Permanently delete "${deleteTarget.title}" from the marketplace?`}
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Confirm Delete</Button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
