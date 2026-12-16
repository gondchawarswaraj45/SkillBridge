import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ProposalCard } from '@/components/marketplace/ProposalCard';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { useApp, ProposalRecord } from '@/context/AppContext';

type ProposalTabId = 'ALL' | 'PENDING' | 'VIEWED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export const MyProposalsPage: React.FC = () => {
  const { proposals, updateProposalStatus, editProposal } = useApp();
  const [activeTab, setActiveTab] = useState<ProposalTabId>('ALL');
  const [withdrawId, setWithdrawId] = useState<string | null>(null);
  const [editingProposal, setEditingProposal] = useState<ProposalRecord | null>(null);
  const [editBudget, setEditBudget] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editCoverLetter, setEditCoverLetter] = useState('');

  const filtered = proposals.filter((p) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PENDING') return p.status === 'SUBMITTED' && !p.clientViewed;
    if (activeTab === 'VIEWED') return p.status === 'SUBMITTED' && Boolean(p.clientViewed);
    return p.status === activeTab;
  });

  const openEditModal = (p: ProposalRecord) => {
    setEditingProposal(p);
    setEditBudget(String(p.proposedBudget));
    setEditDuration(p.duration);
    setEditCoverLetter(p.coverLetter);
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProposal) return;
    editProposal(editingProposal.id, {
      proposedBudget: Number(editBudget) || editingProposal.proposedBudget,
      duration: editDuration.trim() || editingProposal.duration,
      coverLetter: editCoverLetter.trim(),
    });
    setEditingProposal(null);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Proposals
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitor submitted bids, client views, shortlisted invitations, and edits.
            </p>
          </div>
          <Link to="/freelancer/jobs">
            <Button variant="primary" size="sm">Browse Open Projects</Button>
          </Link>
        </div>

        <Tabs
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as ProposalTabId)}
          items={[
            { id: 'ALL', label: 'All', count: proposals.length },
            {
              id: 'PENDING',
              label: 'Pending',
              count: proposals.filter((p) => p.status === 'SUBMITTED' && !p.clientViewed).length,
            },
            {
              id: 'VIEWED',
              label: 'Viewed',
              count: proposals.filter((p) => p.status === 'SUBMITTED' && Boolean(p.clientViewed)).length,
            },
            {
              id: 'SHORTLISTED',
              label: 'Shortlisted',
              count: proposals.filter((p) => p.status === 'SHORTLISTED').length,
            },
            {
              id: 'ACCEPTED',
              label: 'Accepted',
              count: proposals.filter((p) => p.status === 'ACCEPTED').length,
            },
            {
              id: 'REJECTED',
              label: 'Rejected',
              count: proposals.filter((p) => p.status === 'REJECTED').length,
            },
            {
              id: 'WITHDRAWN',
              label: 'Withdrawn',
              count: proposals.filter((p) => p.status === 'WITHDRAWN').length,
            },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No proposals in this status"
            description="Switch tabs above or browse projects to send a tailored proposal."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((p) => (
              <ProposalCard
                key={p.id}
                proposal={p}
                viewer="freelancer"
                onEdit={openEditModal}
                onWithdraw={(id) => setWithdrawId(id)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(withdrawId)}
        title="Withdraw Proposal?"
        description="Are you sure you want to withdraw this bid? Withdrawn proposals move to archive."
        confirmLabel="Withdraw Proposal"
        variant="danger"
        onClose={() => setWithdrawId(null)}
        onConfirm={() => {
          if (withdrawId) updateProposalStatus(withdrawId, 'WITHDRAWN');
          setWithdrawId(null);
        }}
      />

      <Modal
        isOpen={Boolean(editingProposal)}
        onClose={() => setEditingProposal(null)}
        title={`Edit Proposal — ${editingProposal?.id || ''}`}
        description="Update your cover letter, timeline, or proposed bid while still in Submitted review."
      >
        <form onSubmit={handleEditSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Bid Amount ($ USD)"
              type="number"
              value={editBudget}
              onChange={(e) => setEditBudget(e.target.value)}
              required
            />
            <Input
              label="Delivery Timeframe"
              value={editDuration}
              onChange={(e) => setEditDuration(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Cover Letter</label>
            <textarea
              rows={5}
              value={editCoverLetter}
              onChange={(e) => setEditCoverLetter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingProposal(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Updates</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
