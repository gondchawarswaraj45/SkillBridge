import React, { useMemo, useState } from 'react';
import { Layers, Plus, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { MilestoneCard } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp, Milestone } from '@/context/AppContext';
import { cn } from '@/utils/cn';

const FILTERS = [
  { id: 'ALL', label: 'All Milestones' },
  { id: 'PENDING', label: 'Pending Funding' },
  { id: 'FUNDED', label: 'Funded' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'REVIEW', label: 'Under Review' },
  { id: 'REVISION_REQUESTED', label: 'Revision Requested' },
  { id: 'COMPLETED', label: 'Completed & Paid' },
] as const;

export const MilestoneManagementView: React.FC = () => {
  const {
    addMilestone,
    updateMilestoneItem,
    fundMilestone,
    startMilestone,
    approveMilestone,
  } = useApp();
  const { portalRole, basePath, effectiveContractId, contractMilestones } = useWorkspaceScope();

  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('1200');
  const [dueDate, setDueDate] = useState('Due Dec 15, 2026');

  const filtered = useMemo(() => {
    return contractMilestones.filter((m) => {
      if (filter === 'ALL') return true;
      if (filter === 'PENDING') return m.status === 'PENDING' || m.status === 'UPCOMING';
      if (filter === 'REVIEW') {
        return (
          m.status === 'UNDER_REVIEW' ||
          m.status === 'IN_REVIEW' ||
          m.status === 'SUBMITTED' ||
          m.status === 'RESUBMITTED'
        );
      }
      return m.status === filter;
    });
  }, [contractMilestones, filter]);

  const openCreateModal = () => {
    setEditingMilestone(null);
    setTitle('');
    setDescription('');
    setAmount('1200');
    setDueDate('Due Dec 18, 2026');
    setModalOpen(true);
  };

  const openEditModal = (m: Milestone) => {
    setEditingMilestone(m);
    setTitle(m.title);
    setDescription(m.description || '');
    setAmount(String(m.amount));
    setDueDate(m.date);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingMilestone) {
      updateMilestoneItem(
        editingMilestone.num,
        {
          title: title.trim(),
          description: description.trim(),
          amount: Number(amount) || editingMilestone.amount,
          date: dueDate,
        },
        effectiveContractId
      );
    } else {
      addMilestone(effectiveContractId, {
        title: title.trim(),
        description: description.trim() || 'Escrow milestone deliverable phase.',
        amount: Number(amount) || 1000,
        date: dueDate,
      });
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceShell activeSection="milestones">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-500" /> Milestone Lifecycle Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Strict Escrow Progression: Pending → Funded → In Progress → Under Review → Revision Requested / Completed
            </p>
          </div>
          {portalRole === 'client' && (
            <Button variant="primary" size="sm" onClick={openCreateModal} className="gap-1.5 shrink-0">
              <Plus className="w-4 h-4" /> Create Milestone
            </Button>
          )}
        </div>

        <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                  filter === f.id
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" /> Role: {portalRole.toUpperCase()}
          </span>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Layers className="w-6 h-6" />}
            title="No milestones in this filter"
            description="Switch filters or create a new milestone phase."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((m) => (
              <MilestoneCard
                key={`${effectiveContractId}-${m.num}`}
                milestone={m}
                role={portalRole}
                detailsHref={`${basePath}/milestones/${m.num}`}
                submitWorkHref={`${basePath}/submit-work?milestone=${m.num}`}
                reviewHref={`${basePath}/review?milestone=${m.num}`}
                revisionsHref={`${basePath}/revisions?milestone=${m.num}`}
                onFund={() => fundMilestone(m.num, effectiveContractId)}
                onStart={() => startMilestone(m.num, effectiveContractId)}
                onApprove={() => approveMilestone(m.num, effectiveContractId)}
                onEdit={() => openEditModal(m)}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMilestone ? `Edit Milestone #${editingMilestone.num}` : 'Create Contract Milestone'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Milestone Title"
            placeholder="e.g., API Rate Limiting & Telemetry Dashboard"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description &amp; Acceptance Criteria
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specify deliverable artifacts expected before payment release..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Escrow Amount ($ USD)"
              type="number"
              min="50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              label="Target Deadline"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingMilestone ? 'Save Milestone' : 'Add Milestone'}
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
};
