import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, Plus, Save, Send, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

interface HireRouteState {
  proposalId?: string;
  freelancerId?: string;
  freelancerName?: string;
  contractTitle?: string;
  totalBudget?: number;
  terms?: string;
  milestones?: { title: string; amount: number; duration: string }[];
}

export const CreateContractPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { freelancers, jobs, createCustomContract } = useApp();
  const toast = useToast();

  const state = (location.state as HireRouteState | null) || {};

  const [title, setTitle] = useState(state.contractTitle || jobs[0]?.title || 'New Milestone Contract');
  const [selectedFreelancerName, setSelectedFreelancerName] = useState(
    state.freelancerName || freelancers[0]?.name || 'Swaraj Gondchawar'
  );
  const [totalBudget, setTotalBudget] = useState(String(state.totalBudget || 4800));
  const [startDate, setStartDate] = useState('2026-12-18');
  const [endDate, setEndDate] = useState('2027-02-01');
  const [terms, setTerms] = useState(
    state.terms ||
      'Both parties agree to milestone-based escrow custody, IP transfer upon approval, and NDA confidentiality.'
  );
  const [milestonesList, setMilestonesList] = useState<
    { id: string; title: string; amount: number; duration: string }[]
  >(() =>
    state.milestones?.length
      ? state.milestones.map((m, idx) => ({ ...m, id: `cm-${idx}` }))
      : [
          { id: 'cm-1', title: 'Milestone 1: Architecture & DB Schema', amount: 1500, duration: 'Week 1' },
          { id: 'cm-2', title: 'Milestone 2: Full-Stack Implementation', amount: 3300, duration: 'Weeks 2-4' },
        ]
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  const addMilestone = () => {
    setMilestonesList((prev) => [
      ...prev,
      { id: `cm-${Date.now()}`, title: 'Additional Delivery Checkpoint', amount: 1000, duration: '1 week' },
    ]);
  };

  const handleSendContract = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedTalent = freelancers.find((f) => f.name === selectedFreelancerName);
    const newId = createCustomContract({
      title: title.trim(),
      freelancerId: String(matchedTalent?.id || state.freelancerId || '101'),
      freelancerName: selectedFreelancerName,
      proposalId: state.proposalId,
      totalBudget: Number(totalBudget) || 4800,
      startDate,
      dueDate: endDate,
      initialMilestoneTitle: milestonesList[0]?.title || 'Milestone 1: Kickoff',
      initialEscrow: milestonesList[0]?.amount || Math.round((Number(totalBudget) || 4800) * 0.3),
    });

    navigate(`/client/contracts/${newId}/confirmation`);
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-4xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Create Digital Contract</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Define deliverables, payment milestones, dates, and contractual terms before locking initial escrow.
            </p>
          </div>

          <form onSubmit={handleSendContract} className="space-y-5">
            <Input
              label="Contract Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Freelancer"
                value={selectedFreelancerName}
                onChange={(e) => setSelectedFreelancerName(e.target.value)}
                options={freelancers.map((f) => ({ label: `${f.name} (${f.rateLabel})`, value: f.name }))}
              />
              <Input
                label="Total Contract Budget ($ USD)"
                type="number"
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                required
              />
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase text-slate-500">
                  Escrow Milestones ({milestonesList.length})
                </label>
                <Button type="button" variant="outline" size="sm" onClick={addMilestone}>
                  <Plus className="w-3.5 h-3.5" /> Add Milestone
                </Button>
              </div>
              {milestonesList.map((m) => (
                <div
                  key={m.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40"
                >
                  <div className="sm:col-span-6">
                    <Input
                      label="Milestone Title"
                      value={m.title}
                      onChange={(e) =>
                        setMilestonesList((prev) =>
                          prev.map((row) => (row.id === m.id ? { ...row, title: e.target.value } : row))
                        )
                      }
                      required
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      label="Escrow Amount ($)"
                      type="number"
                      value={m.amount}
                      onChange={(e) =>
                        setMilestonesList((prev) =>
                          prev.map((row) =>
                            row.id === m.id ? { ...row, amount: Number(e.target.value) } : row
                          )
                        )
                      }
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      label="Timeline"
                      value={m.duration}
                      onChange={(e) =>
                        setMilestonesList((prev) =>
                          prev.map((row) => (row.id === m.id ? { ...row, duration: e.target.value } : row))
                        )
                      }
                      required
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {milestonesList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setMilestonesList((prev) => prev.filter((row) => row.id !== m.id))}
                        aria-label="Remove milestone"
                        className="p-2 text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Terms and Conditions
              </label>
              <textarea
                rows={3}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                required
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => toast.success('Contract Draft Saved', 'Contract terms cached cleanly.')}
              >
                <Save className="w-4 h-4" /> Save Draft
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}>
                  <Eye className="w-4 h-4" /> Preview Contract
                </Button>
                <Button type="submit" variant="primary" size="lg">
                  <Send className="w-4 h-4" /> Send Contract &amp; Lock Escrow
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>

      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Contract Summary Preview">
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-extrabold text-slate-900 dark:text-white">{title}</p>
          <p className="text-slate-500 dark:text-slate-400">
            Contractor: <strong className="text-slate-900 dark:text-white">{selectedFreelancerName}</strong> · Total{' '}
            <strong>${Number(totalBudget).toLocaleString()}</strong>
          </p>
          <p className="text-slate-600 dark:text-slate-300">{terms}</p>
          <div className="pt-2 flex justify-end">
            <Button size="sm" onClick={() => setPreviewOpen(false)}>Close Preview</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};
