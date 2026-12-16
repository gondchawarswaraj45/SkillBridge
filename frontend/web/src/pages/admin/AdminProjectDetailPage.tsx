import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Briefcase, FileText, Milestone as MilestoneIcon, DollarSign, ShieldAlert } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentUser,
    jobs,
    proposals,
    contracts,
    milestones,
    transactions,
    securityReports,
    moderateJob,
  } = useApp();
  const { addAuditLog } = usePlatform();

  const job = jobs.find((j) => String(j.id) === id);

  if (!job) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Project Not Found"
            description="This listing may have been removed or archived."
            actionLabel="All Projects"
            onAction={() => navigate('/admin/projects')}
          />
        </div>
      </AdminLayout>
    );
  }

  const relatedProposals = proposals.filter((p) => p.jobId === job.id);
  const relatedContract = contracts.find((c) => c.title.toLowerCase() === job.title.toLowerCase()) || contracts[0];
  const relatedMilestones = relatedContract
    ? milestones.filter((m) => m.contractId === relatedContract.id)
    : [];
  const relatedPayments = relatedContract
    ? transactions.filter((t) => t.contractId === relatedContract.id)
    : [];
  const relatedReports = securityReports.filter((r) =>
    r.targetName.toLowerCase().includes(job.title.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm">PROJECT #{job.id}</Badge>
              <Badge variant={job.status === 'OPEN' ? 'success' : 'warning'} size="sm">{job.status}</Badge>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{job.title}</h1>
            <p className="text-xs text-slate-500">
              Client: <span className="font-bold">{job.client}</span> ({job.clientCountry}) · Rating {job.clientRating} · {job.clientSpent}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="success"
              onClick={() => {
                moderateJob(job.id, 'OPEN');
                addAuditLog(currentUser.name, 'PROJECT_APPROVED', `JOB-${job.id}`, `Approved ${job.title}`);
              }}
            >
              Approve Listing
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                moderateJob(job.id, 'DISPUTED');
                addAuditLog(currentUser.name, 'PROJECT_FLAGGED', `JOB-${job.id}`, `Flagged ${job.title}`);
              }}
            >
              Flag Listing
            </Button>
          </div>
        </div>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-400">
            <Briefcase className="w-4 h-4 text-brand-500" /> Project Specification
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{job.description}</p>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((sk) => (
              <Badge key={sk} variant="neutral" size="sm">{sk}</Badge>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div><span className="text-slate-400">Budget:</span> <span className="font-extrabold">{job.budget}</span></div>
            <div><span className="text-slate-400">Type:</span> <span className="font-extrabold">{job.type}</span></div>
            <div><span className="text-slate-400">Duration:</span> <span className="font-extrabold">{job.duration}</span></div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-500" /> Proposals ({relatedProposals.length})
            </h2>
            {relatedProposals.length === 0 ? (
              <p className="text-xs text-slate-400">No proposals submitted on this job.</p>
            ) : (
              relatedProposals.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{p.freelancerName}</span>
                    <Badge variant="primary" size="sm">{p.status}</Badge>
                  </div>
                  <p className="text-slate-500">Bid: ${p.proposedBudget.toLocaleString()} · {p.duration}</p>
                </div>
              ))
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MilestoneIcon className="w-4 h-4 text-emerald-500" /> Hired Contract &amp; Milestones ({relatedMilestones.length})
            </h2>
            {relatedContract && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs flex items-center justify-between">
                <span>{relatedContract.freelancerName} · ${relatedContract.amount.toLocaleString()}</span>
                <Link to={`/admin/contracts/${relatedContract.id}`} className="font-bold text-brand-500 hover:underline">
                  Inspect Contract →
                </Link>
              </div>
            )}
            {relatedMilestones.map((m) => (
              <div key={m.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between">
                <span className="font-bold">#{m.num} {m.title}</span>
                <Badge variant="neutral" size="sm">{m.status} · ${m.amount}</Badge>
              </div>
            ))}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-500" /> Payment Records ({relatedPayments.length})
            </h2>
            {relatedPayments.map((t) => (
              <Link
                key={t.id}
                to={`/admin/payments/${t.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <span className="font-bold">{t.id} · {t.description}</span>
                <span className="font-extrabold text-emerald-600">${t.amount.toLocaleString()}</span>
              </Link>
            ))}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500" /> Security Reports ({relatedReports.length})
            </h2>
            {relatedReports.length === 0 ? (
              <p className="text-xs text-slate-400">Zero security incidents filed against this project.</p>
            ) : (
              relatedReports.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{r.id}</span>
                    <Badge variant="danger" size="sm">{r.status}</Badge>
                  </div>
                  <p>{r.description}</p>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
