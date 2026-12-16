import React, { useState } from 'react';
import { FileText, Search, CheckCircle2, Ban } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useApp, ProposalRecord } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminProposalsPage: React.FC = () => {
  const { currentUser, proposals, updateProposalStatus } = useApp();
  const { addAuditLog } = usePlatform();
  const [search, setSearch] = useState('');
  const [inspecting, setInspecting] = useState<ProposalRecord | null>(null);

  const filtered = proposals.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      p.jobTitle.toLowerCase().includes(q) ||
      p.freelancerName.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-brand-500" /> Proposal Monitoring
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Audit freelancer bids across open projects for rate fairness, spam, or policy violations.
          </p>
        </div>

        <Card className="p-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search proposal ID, freelancer, or project..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Project &amp; Freelancer</th>
                  <th className="px-5 py-4">Bid</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono font-bold text-slate-400">{p.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{p.jobTitle}</p>
                      <span className="text-[11px] text-slate-400">{p.freelancerName} · {p.duration}</span>
                    </td>
                    <td className="px-5 py-4 font-bold text-brand-600 dark:text-brand-400">
                      ${p.proposedBudget.toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          p.status === 'ACCEPTED' || p.status === 'SHORTLISTED'
                            ? 'success'
                            : p.status === 'REJECTED' || p.status === 'WITHDRAWN'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      <Button size="sm" variant="outline" onClick={() => setInspecting(p)}>
                        Inspect
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          updateProposalStatus(p.id, 'REJECTED', 'Moderated by Admin Trust & Safety.');
                          addAuditLog(currentUser.name, 'PROPOSAL_REJECTED', p.id, `Rejected proposal on "${p.jobTitle}".`);
                        }}
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {inspecting && (
        <Modal
          isOpen={!!inspecting}
          onClose={() => setInspecting(null)}
          title={`Proposal ${inspecting.id}`}
          description={`${inspecting.freelancerName} -> ${inspecting.jobTitle}`}
        >
          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <p><span className="font-bold">Proposed Budget:</span> ${inspecting.proposedBudget.toLocaleString()} ({inspecting.duration})</p>
            <p><span className="font-bold">Status:</span> {inspecting.status}</p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              {inspecting.coverLetter}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setInspecting(null)}>Close</Button>
              <Button
                variant="success"
                onClick={() => {
                  updateProposalStatus(inspecting.id, 'SHORTLISTED', 'Verified compliant by Admin.');
                  addAuditLog(currentUser.name, 'PROPOSAL_CLEARED', inspecting.id, 'Cleared proposal.');
                  setInspecting(null);
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Clear Proposal
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
