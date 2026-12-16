import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Scale,
  Eye,
  Paperclip,
  MessageSquare,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, DisputeStatus } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

function disputeVariant(status: DisputeStatus): 'danger' | 'warning' | 'success' | 'neutral' {
  if (status === 'OPEN') return 'danger';
  if (status === 'UNDER_REVIEW') return 'warning';
  if (status === 'RESOLVED') return 'success';
  return 'neutral';
}

export const AdminDisputesListPage: React.FC = () => {
  const { disputesList } = useApp();
  const [tab, setTab] = useState<'ALL' | DisputeStatus>('ALL');

  const filtered = useMemo(
    () => disputesList.filter((d) => tab === 'ALL' || d.status === tab),
    [disputesList, tab]
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="w-6 h-6 text-rose-500" /> Escrow Dispute Arbitration Queue
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Examine bilateral statements, workspace evidence, and split or release locked milestone escrow cleanly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ALL', 'OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED'] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={tab === st ? 'primary' : 'outline'}
              onClick={() => setTab(st)}
            >
              {st.replace(/_/g, ' ')} ({st === 'ALL' ? disputesList.length : disputesList.filter((d) => d.status === st).length})
            </Button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No Disputes in This Category"
            description="Active arbitration cases appear here whenever a milestone disagreement is raised."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((d) => (
              <Card key={d.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{d.id}</span>
                    <Badge variant={disputeVariant(d.status)} size="sm">
                      {d.status.replace(/_/g, ' ')}
                    </Badge>
                    <Badge variant="primary" size="sm">
                      ${d.amountDisputed.toLocaleString()} Disputed
                    </Badge>
                    <span className="text-[11px] text-slate-400">{d.createdAt}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{d.projectTitle}</h3>
                  <p className="text-xs text-slate-500">
                    {d.clientName} ↔ {d.freelancerName}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{d.reason}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <Link to={`/admin/disputes/${d.id}`}>
                    <Button size="sm" variant="outline">
                      <Eye className="w-3.5 h-3.5" /> Inspect Case
                    </Button>
                  </Link>
                  {(d.status === 'OPEN' || d.status === 'UNDER_REVIEW') && (
                    <Link to={`/admin/disputes/${d.id}/resolve`}>
                      <Button size="sm" variant="primary">Resolve Dispute</Button>
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export const AdminDisputeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, disputesList, contracts, milestones, updateDisputeStatus, resolveDispute } = useApp();
  const { addAuditLog } = usePlatform();

  const dispute = disputesList.find((d) => d.id === id);

  if (!dispute) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Dispute Case Not Found"
            description="No arbitration case matches this reference ID."
            actionLabel="All Disputes"
            onAction={() => navigate('/admin/disputes')}
          />
        </div>
      </AdminLayout>
    );
  }

  const contract = contracts.find((c) => c.id === dispute.contractId);
  const contractMilestones = milestones.filter((m) => m.contractId === dispute.contractId);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">{dispute.id}</span>
              <Badge variant={disputeVariant(dispute.status)} size="sm">
                {dispute.status.replace(/_/g, ' ')}
              </Badge>
              <Badge variant="warning" size="sm">
                ${dispute.amountDisputed.toLocaleString()} Held
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {dispute.projectTitle}
            </h1>
            <p className="text-xs text-slate-500">
              Client: <span className="font-bold">{dispute.clientName}</span> vs. Freelancer:{' '}
              <span className="font-bold">{dispute.freelancerName}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(dispute.status === 'OPEN' || dispute.status === 'UNDER_REVIEW') && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    updateDisputeStatus(dispute.id, 'UNDER_REVIEW', 'Requested additional screenshots and git commits.');
                    addAuditLog(currentUser.name, 'DISPUTE_INFO_REQUESTED', dispute.id, 'Marked UNDER_REVIEW; requested extra evidence.');
                  }}
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Request More Info
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    resolveDispute(dispute.id, {
                      decision: 'REFUND_CLIENT',
                      refundPercent: 100,
                      releasePercent: 0,
                      adminNotes: 'Full refund ordered by Admin arbitrator.',
                    });
                    addAuditLog(currentUser.name, 'DISPUTE_REFUNDED', dispute.id, 'Ordered 100% client refund.');
                  }}
                >
                  Approve Refund
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    resolveDispute(dispute.id, {
                      decision: 'REJECT',
                      refundPercent: 0,
                      releasePercent: 0,
                      adminNotes: 'Dispute claim rejected; original milestone schedule stands.',
                    });
                    addAuditLog(currentUser.name, 'DISPUTE_REJECTED', dispute.id, 'Rejected dispute claim.');
                  }}
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject Claim
                </Button>
                <Link to={`/admin/disputes/${dispute.id}/resolve`}>
                  <Button size="sm" variant="success">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Dispute
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Bilateral Statements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-2 border-l-4 border-l-brand-500">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Client Statement ({dispute.clientName})
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {dispute.clientStatement}
            </p>
          </Card>

          <Card className="p-6 space-y-2 border-l-4 border-l-emerald-500">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Freelancer Statement ({dispute.freelancerName})
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {dispute.freelancerStatement}
            </p>
          </Card>
        </div>

        {/* Evidence, Chat & Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-500" /> Message Excerpts &amp; Evidence
            </h3>
            <div className="space-y-2">
              {dispute.messageExcerpts.map((msg, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
                  {msg}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {dispute.evidenceFiles.map((file) => (
                <span
                  key={file}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                >
                  <Paperclip className="w-3.5 h-3.5 text-brand-500" /> {file}
                </span>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Contract &amp; Milestone Context
              </h3>
              {contract && (
                <Link to={`/admin/contracts/${contract.id}`} className="text-xs font-bold text-brand-500 hover:underline">
                  View Contract →
                </Link>
              )}
            </div>
            {contractMilestones.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs flex justify-between">
                <span className="font-bold">#{m.num} {m.title}</span>
                <Badge variant="neutral" size="sm">${m.amount} · {m.status}</Badge>
              </div>
            ))}
          </Card>
        </div>

        {dispute.decisionSummary && (
          <Card className="p-5 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 space-y-1">
            <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              Final Decision: {dispute.decisionSummary}
            </p>
            {dispute.adminNotes && (
              <p className="text-xs text-emerald-800 dark:text-emerald-200">{dispute.adminNotes}</p>
            )}
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export const AdminDisputeResolvePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, disputesList, resolveDispute } = useApp();
  const { addAuditLog } = usePlatform();

  const dispute = disputesList.find((d) => d.id === id);

  const [decision, setDecision] = useState<'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT'>('SPLIT');
  const [refundPercent, setRefundPercent] = useState(50);
  const [releasePercent, setReleasePercent] = useState(50);
  const [adminNotes, setAdminNotes] = useState('');

  if (!dispute) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Dispute Not Found"
            actionLabel="All Disputes"
            onAction={() => navigate('/admin/disputes')}
          />
        </div>
      </AdminLayout>
    );
  }

  const handleDecisionChange = (val: 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT') => {
    setDecision(val);
    if (val === 'REFUND_CLIENT') {
      setRefundPercent(100);
      setReleasePercent(0);
    } else if (val === 'RELEASE_FREELANCER') {
      setRefundPercent(0);
      setReleasePercent(100);
    } else if (val === 'REJECT') {
      setRefundPercent(0);
      setReleasePercent(0);
    } else {
      setRefundPercent(50);
      setReleasePercent(50);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resolveDispute(dispute.id, {
      decision,
      refundPercent,
      releasePercent,
      adminNotes: adminNotes.trim() || 'Resolved after bilateral evidence review.',
    });
    addAuditLog(
      currentUser.name,
      'DISPUTE_RESOLVED',
      dispute.id,
      `Decision ${decision} (${refundPercent}% refund / ${releasePercent}% release) on $${dispute.amountDisputed}.`
    );
    navigate(`/admin/disputes/${dispute.id}`);
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <Badge variant="danger" size="sm">Binding Arbitration Decision</Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Resolve Dispute {dispute.id}
          </h1>
          <p className="text-xs text-slate-500">
            Disputed Pool: <span className="font-bold">${dispute.amountDisputed.toLocaleString()}</span> · {dispute.projectTitle}
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Arbitration Ruling
              </label>
              <select
                value={decision}
                onChange={(e) =>
                  handleDecisionChange(
                    e.target.value as 'SPLIT' | 'REFUND_CLIENT' | 'RELEASE_FREELANCER' | 'REJECT'
                  )
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="SPLIT">Custom Escrow Split (Client Refund + Freelancer Release)</option>
                <option value="REFUND_CLIENT">100% Refund to Client</option>
                <option value="RELEASE_FREELANCER">100% Release to Freelancer</option>
                <option value="REJECT">Reject Dispute Claim (No Ledger Change)</option>
              </select>
            </div>

            {decision === 'SPLIT' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Client Refund % ({refundPercent}%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={refundPercent}
                    onChange={(e) => {
                      const v = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      setRefundPercent(v);
                      setReleasePercent(100 - v);
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Freelancer Release % ({releasePercent}%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={releasePercent}
                    onChange={(e) => {
                      const v = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      setReleasePercent(v);
                      setRefundPercent(100 - v);
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Official Arbitrator Notes
              </label>
              <textarea
                rows={4}
                required
                placeholder="Document reasoning referencing signed scope, test results, and evidence..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Finalize Arbitration &amp; Update Ledger
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
};
