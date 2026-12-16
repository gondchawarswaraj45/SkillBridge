import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Flag,
  Eye,
  Paperclip,
  Star,
  Trash2,
  FolderTree,
  Tags,
  Plus,
  Edit3,
  GitMerge,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform, CategoryRecord, SkillRecord } from '@/context/PlatformContext';

export const AdminReportsListPage: React.FC = () => {
  const { currentUser, securityReports, flaggedAccounts, updateSecurityReportStatus, suspendAccount, dismissFlag } =
    useApp();
  const { addAuditLog } = usePlatform();
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');

  const filtered = securityReports.filter((r) => {
    if (filter === 'OPEN') return r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW';
    if (filter === 'RESOLVED') return r.status === 'ACTION_TAKEN' || r.status === 'DISMISSED';
    return true;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Flag className="w-6 h-6 text-amber-500" /> User Reports &amp; Moderation Queue
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Investigate user-filed scam/abuse reports alongside AI anomaly telemetry.
            </p>
          </div>
          <div className="flex gap-2">
            {(['ALL', 'OPEN', 'RESOLVED'] as const).map((t) => (
              <Button key={t} size="sm" variant={filter === t ? 'primary' : 'outline'} onClick={() => setFilter(t)}>
                {t}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((rpt) => (
            <Card key={rpt.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{rpt.id}</span>
                  <Badge variant={rpt.status === 'ACTION_TAKEN' ? 'success' : rpt.status === 'DISMISSED' ? 'neutral' : 'warning'} size="sm">
                    {rpt.status.replace(/_/g, ' ')}
                  </Badge>
                  <Badge variant={rpt.aiSeverity === 'HIGH' ? 'danger' : 'warning'} size="sm">
                    AI Risk {rpt.aiRiskScore}/100
                  </Badge>
                </div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {rpt.targetName} <span className="font-normal text-slate-400">({rpt.targetType})</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{rpt.description}</p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <Link to={`/admin/reports/${rpt.id}`}>
                  <Button size="sm" variant="outline"><Eye className="w-3.5 h-3.5" /> Inspect Report</Button>
                </Link>
                {(rpt.status === 'SUBMITTED' || rpt.status === 'UNDER_REVIEW') && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      updateSecurityReportStatus(rpt.id, 'ACTION_TAKEN', 'Action taken from reports list.');
                      addAuditLog(currentUser.name, 'REPORT_ACTION_TAKEN', rpt.id, `Actioned ${rpt.targetName}`);
                    }}
                  >
                    Take Action
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-3 pt-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            AI Flagged Accounts ({flaggedAccounts.length})
          </h2>
          {flaggedAccounts.map((f) => (
            <Card key={f.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={f.riskLevel === 'HIGH' ? 'danger' : 'warning'} size="sm">{f.riskLevel}</Badge>
                  <Badge variant="neutral" size="sm">{f.status}</Badge>
                  <span className="text-xs font-bold text-brand-500">{f.aiConfidence}</span>
                </div>
                <p className="font-extrabold text-sm mt-1">{f.user} ({f.id})</p>
                <p className="text-xs text-slate-500">{f.reason}</p>
              </div>
              {f.status === 'ACTIVE' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      dismissFlag(f.id);
                      addAuditLog(currentUser.name, 'FLAG_DISMISSED', f.id, `Dismissed anomaly flag on ${f.user}`);
                    }}
                  >
                    Dismiss
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      suspendAccount(f.id);
                      addAuditLog(currentUser.name, 'ACCOUNT_SUSPENDED', f.id, `Suspended ${f.user}`);
                    }}
                  >
                    Suspend
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, securityReports, updateSecurityReportStatus } = useApp();
  const { addAuditLog } = usePlatform();

  const report = securityReports.find((r) => r.id === id);

  if (!report) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Security Report Not Found"
            actionLabel="All Reports"
            onAction={() => navigate('/admin/reports')}
          />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">{report.id}</span>
            <Badge variant={report.status === 'ACTION_TAKEN' ? 'success' : 'warning'} size="sm">
              {report.status.replace(/_/g, ' ')}
            </Badge>
            <Badge variant={report.aiSeverity === 'HIGH' ? 'danger' : 'warning'} size="sm">
              AI Risk {report.aiRiskScore}/100 ({report.aiSeverity})
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Reported {report.targetType}: {report.targetName}
          </h1>
          <p className="text-xs text-slate-500">
            Submitted by {report.reporterName} ({report.reporterRole}) · {report.submittedAt}
          </p>
        </div>

        <Card className="p-6 space-y-5">
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
              Incident Details
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{report.description}</p>
          </div>

          {report.evidenceFiles.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Attached Evidence ({report.evidenceFiles.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {report.evidenceFiles.map((file) => (
                  <span
                    key={file}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-brand-500" /> {file}
                  </span>
                ))}
              </div>
            </div>
          )}

          {report.resolutionNotes && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300">
              Resolution: {report.resolutionNotes}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                updateSecurityReportStatus(report.id, 'UNDER_REVIEW', 'Under active moderator investigation.');
                addAuditLog(currentUser.name, 'REPORT_UNDER_REVIEW', report.id, `Investigating ${report.targetName}`);
              }}
            >
              Mark Under Review
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                updateSecurityReportStatus(report.id, 'ACTION_TAKEN', 'Account/listing suspended & reporter notified.');
                addAuditLog(currentUser.name, 'REPORT_ACTION_TAKEN', report.id, `Confirmed violation on ${report.targetName}`);
              }}
            >
              Confirm Action Taken
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                updateSecurityReportStatus(report.id, 'DISMISSED', 'Reviewed — no policy breach confirmed.');
                addAuditLog(currentUser.name, 'REPORT_DISMISSED', report.id, `Dismissed ${report.id}`);
              }}
            >
              Dismiss Report
            </Button>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminReviewModerationPage: React.FC = () => {
  const { currentUser, reviewsList, deleteReview } = useApp();
  const { addAuditLog } = usePlatform();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-500" /> Review &amp; Rating Moderation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Audit verified contract reviews to filter spam, coercion, or abusive feedback.
          </p>
        </div>

        <div className="space-y-4">
          {reviewsList.map((rev) => (
            <Card key={rev.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{rev.id}</span>
                  <Badge variant="warning" size="sm">★ {rev.overallRating.toFixed(1)}</Badge>
                  <span className="text-xs text-slate-400">{rev.createdAt}</span>
                </div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {rev.reviewerName} → {rev.recipientName} ({rev.projectTitle})
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 italic">&ldquo;{rev.feedback}&rdquo;</p>
              </div>

              <div className="flex gap-2 shrink-0">
                <Link to={`/reviews/${rev.id}`}>
                  <Button size="sm" variant="outline"><Eye className="w-3.5 h-3.5" /></Button>
                </Link>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    deleteReview(rev.id);
                    addAuditLog(currentUser.name, 'REVIEW_DELETED', rev.id, `Removed review on ${rev.projectTitle}`);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const { currentUser } = useApp();
  const { categoriesList, addCategory, updateCategory, deleteCategory, toggleCategoryActive, addAuditLog } =
    usePlatform();

  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addCategory(newName.trim());
    addAuditLog(currentUser.name, 'CATEGORY_ADDED', newName.trim(), 'Added marketplace category.');
    setNewName('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editName.trim()) return;
    updateCategory(editing.id, editName.trim());
    addAuditLog(currentUser.name, 'CATEGORY_EDITED', editing.id, `Renamed category to ${editName.trim()}.`);
    setEditing(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderTree className="w-6 h-6 text-brand-500" /> Marketplace Category Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes sync immediately with the Homepage category showcase and public /categories directory.
          </p>
        </div>

        <Card className="p-5">
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="New category title (e.g. Blockchain & Smart Contracts)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs text-slate-900 dark:text-white"
            />
            <Button type="submit" variant="primary" size="sm">
              <Plus className="w-4 h-4" /> Add Category
            </Button>
          </form>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categoriesList.map((cat) => (
            <Card key={cat.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{cat.name}</h3>
                  <Badge variant={cat.active ? 'success' : 'neutral'} size="sm">
                    {cat.active ? 'ACTIVE' : 'HIDDEN'}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  /{cat.slug} · {cat.projectsCount} projects · {cat.freelancersCount} talent
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditing(cat);
                    setEditName(cat.name);
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    toggleCategoryActive(cat.id);
                    addAuditLog(currentUser.name, 'CATEGORY_TOGGLED', cat.name, `Toggled visibility -> ${!cat.active}`);
                  }}
                >
                  {cat.active ? 'Disable' : 'Activate'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    deleteCategory(cat.id);
                    addAuditLog(currentUser.name, 'CATEGORY_DELETED', cat.name, 'Deleted category.');
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {editing && (
        <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={`Edit Category: ${editing.name}`}>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Category</Button>
            </div>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
};

export const AdminSkillsPage: React.FC = () => {
  const { currentUser } = useApp();
  const { skillsList, categoriesList, addSkill, updateSkill, deleteSkill, mergeSkills, addAuditLog } =
    usePlatform();

  const [name, setName] = useState('');
  const [cat, setCat] = useState(categoriesList[0]?.name || 'Web Development');
  const [editing, setEditing] = useState<SkillRecord | null>(null);
  const [editName, setEditName] = useState('');
  const [mergeSource, setMergeSource] = useState(skillsList[0]?.id || '');
  const [mergeTarget, setMergeTarget] = useState(skillsList[1]?.id || '');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSkill(name.trim(), cat);
    addAuditLog(currentUser.name, 'SKILL_ADDED', name.trim(), `Added under ${cat}`);
    setName('');
  };

  const handleMerge = () => {
    if (!mergeSource || !mergeTarget || mergeSource === mergeTarget) return;
    mergeSkills(mergeSource, mergeTarget);
    addAuditLog(currentUser.name, 'SKILLS_MERGED', `${mergeSource} -> ${mergeTarget}`, 'Consolidated duplicate skills.');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Tags className="w-6 h-6 text-brand-500" /> Verified Skills Taxonomy
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Maintain canonical skill tags used by talent matching algorithms and merge duplicate synonyms.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <form onSubmit={handleAdd} className="space-y-3">
              <p className="text-xs font-extrabold uppercase text-slate-500">Add New Skill Tag</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Skill name (e.g. Kubernetes)..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                />
                <select
                  value={cat}
                  onChange={(e) => setCat(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="primary">Add</Button>
              </div>
            </form>
          </Card>

          <Card className="p-5 space-y-3">
            <p className="text-xs font-extrabold uppercase text-slate-500 flex items-center gap-1.5">
              <GitMerge className="w-3.5 h-3.5 text-amber-500" /> Merge Duplicate Skills
            </p>
            <div className="flex flex-col sm:flex-row gap-2 items-center">
              <select
                value={mergeSource}
                onChange={(e) => setMergeSource(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                {skillsList.map((s) => (
                  <option key={s.id} value={s.id}>Source: {s.name}</option>
                ))}
              </select>
              <span className="text-xs font-bold text-slate-400">→</span>
              <select
                value={mergeTarget}
                onChange={(e) => setMergeTarget(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                {skillsList.map((s) => (
                  <option key={s.id} value={s.id}>Target: {s.name}</option>
                ))}
              </select>
              <Button size="sm" variant="outline" onClick={handleMerge}>Merge</Button>
            </div>
          </Card>
        </div>

        <Card className="p-0 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Skill</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Usage Count</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {skillsList.map((sk) => (
                <tr key={sk.id}>
                  <td className="px-5 py-3.5 font-extrabold text-slate-900 dark:text-white">{sk.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{sk.category}</td>
                  <td className="px-5 py-3.5 font-bold text-brand-600">{sk.usageCount}</td>
                  <td className="px-5 py-3.5 text-right space-x-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(sk);
                        setEditName(sk.name);
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        deleteSkill(sk.id);
                        addAuditLog(currentUser.name, 'SKILL_DELETED', sk.name, 'Removed skill tag.');
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {editing && (
        <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={`Edit Skill: ${editing.name}`}>
          <div className="space-y-4">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  updateSkill(editing.id, editName, editing.category);
                  addAuditLog(currentUser.name, 'SKILL_EDITED', editing.id, `Updated skill to ${editName}`);
                  setEditing(null);
                }}
              >
                Save Skill
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
