import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, GitPullRequest, Plus, RotateCcw } from 'lucide-react';
import type { ChangeRequestCategory, FeatureStatus } from '@skillbridge/shared';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const FeatureMonitoringPage: React.FC = () => {
  const { projectId, role } = useMonitoringScope();
  const { state, addFeature, updateFeatureStatus } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const features = state.features.filter((f) => f.projectId === effId);

  const [title, setTitle] = useState('');
  const category = 'Core Domain';
  const [deadline, setDeadline] = useState('2026-12-05');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addFeature({
      projectId: effId,
      title: title.trim(),
      description: 'Scoped module feature tracked against baseline.',
      category,
      priority: 'HIGH',
      assignedTo: currentUser.name,
      startDate: '2026-11-26',
      deadline,
      expectedCompletion: deadline,
      progressPercent: 0,
      status: 'NOT_STARTED',
      dependencies: [],
      testingStatus: 'PENDING',
    });
    setTitle('');
  };

  const badgeTone = (s: FeatureStatus) =>
    s === 'APPROVED' ? 'success' : s === 'REVISION_REQUESTED' ? 'danger' : s === 'UNDER_REVIEW' || s === 'RESUBMITTED' ? 'warning' : 'primary';

  return (
    <MonitoringLayout title="Feature & Scope Monitoring">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Track module-level progress from NOT_STARTED through Client Approval or Revision loops.
        </p>
        {role !== 'admin' && (
          <Link to={`/${role}/projects/${projectId}/change-requests`}>
            <Button size="sm" variant="secondary">
              <GitPullRequest className="w-3.5 h-3.5" /> Open Change Requests
            </Button>
          </Link>
        )}
      </div>

      {role !== 'admin' && (
        <Card className="p-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="New Feature Title (e.g. Order Analytics)"
              className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
              required
            />
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Add Feature</Button>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {features.map((f) => (
          <Card key={f.id} className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{f.title}</h3>
                  <Badge variant={badgeTone(f.status)} size="sm">{f.status.replace(/_/g, ' ')}</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {f.category} · Assigned: {f.assignedTo} · Deadline: {f.deadline} · Testing: {f.testingStatus}
                </p>
              </div>
              <div className="text-sm font-extrabold text-brand-600 dark:text-brand-300">{f.progressPercent}%</div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-brand-500" style={{ width: `${f.progressPercent}%` }} />
            </div>

            {role !== 'admin' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {role === 'freelancer' && (f.status === 'NOT_STARTED' || f.status === 'IN_PROGRESS' || f.status === 'REVISION_REQUESTED') && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => updateFeatureStatus(f.id, 'IN_PROGRESS', Math.min(90, f.progressPercent + 20))}>
                      +20% Progress
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => updateFeatureStatus(f.id, f.status === 'REVISION_REQUESTED' ? 'RESUBMITTED' : 'UNDER_REVIEW', 95)}>
                      Submit for Client Review
                    </Button>
                  </>
                )}
                {role === 'client' && (f.status === 'UNDER_REVIEW' || f.status === 'RESUBMITTED') && (
                  <>
                    <Button size="sm" variant="primary" onClick={() => updateFeatureStatus(f.id, 'APPROVED', 100)}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Feature
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => updateFeatureStatus(f.id, 'REVISION_REQUESTED', 75, 'Requested edge-case UI polish.')}>
                      <RotateCcw className="w-3.5 h-3.5" /> Request Revision
                    </Button>
                  </>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </MonitoringLayout>
  );
};

export const ChangeRequestsPage: React.FC = () => {
  const { projectId, role, snapshot } = useMonitoringScope();
  const { state, createChangeRequest, respondChangeRequest } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const crs = state.changeRequests.filter((c) => c.projectId === effId);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ChangeRequestCategory>('ADDITIONAL_FEATURE');
  const [reason, setReason] = useState('');
  const [addCost, setAddCost] = useState('4000');
  const [addDays, setAddDays] = useState('3');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || role === 'admin') return;
    createChangeRequest({
      projectId: effId,
      title: title.trim(),
      category,
      description: reason.trim() || 'Requested contract scope update.',
      reason: reason.trim() || 'Business evolution requirement',
      originalRequirement: snapshot.baseline.agreedScope,
      proposedChange: title.trim(),
      addedFeatures: [title.trim()],
      removedFeatures: [],
      additionalCost: Number(addCost) || 0,
      additionalDays: Number(addDays) || 0,
      milestoneImpact: `+₹${addCost} / +${addDays} days`,
      attachments: [],
      requestedBy: role === 'client' ? 'CLIENT' : 'FREELANCER',
      requestedByName: currentUser.name,
    });
    setTitle('');
    setReason('');
  };

  return (
    <MonitoringLayout title="Contractual Scope Change Requests">
      {/* Baseline Diff Banner */}
      <Card className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40">
        <div>
          <p className="text-[11px] font-bold uppercase text-slate-400">Original Immutable Baseline</p>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">
            ₹{snapshot.baseline.originalContractAmount.toLocaleString()} · Due {snapshot.baseline.originalDeadline}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase text-indigo-500">Revised Approved Baseline</p>
          <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-300">
            ₹{snapshot.baseline.revisedContractAmount.toLocaleString()} · Due {snapshot.baseline.revisedDeadline}
          </p>
        </div>
      </Card>

      {role !== 'admin' && (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Initiate Change Request (Requires Mutual Client + Freelancer Approval)
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Change Request Title"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                required
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ChangeRequestCategory)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
              >
                <option value="ADDITIONAL_FEATURE">Additional Feature</option>
                <option value="FEATURE_MODIFICATION">Feature Modification</option>
                <option value="BUDGET_CHANGE">Budget Change</option>
                <option value="DEADLINE_EXTENSION">Deadline Extension</option>
                <option value="TECHNICAL_CHANGE">Technical Requirement Change</option>
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <input type="number" value={addCost} onChange={(e) => setAddCost(e.target.value)} placeholder="Cost Impact (₹)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              <input type="number" value={addDays} onChange={(e) => setAddDays(e.target.value)} placeholder="Time Impact (Days)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Justification / Reason" className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            </div>
            <Button type="submit" size="sm" variant="primary">Submit Change Request</Button>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {crs.map((cr) => {
          const userRoleKey = role === 'client' ? 'CLIENT' : 'FREELANCER';
          const canApprove =
            role !== 'admin' &&
            cr.status !== 'APPROVED' &&
            cr.status !== 'REJECTED' &&
            ((userRoleKey === 'CLIENT' && !cr.clientApproved) ||
              (userRoleKey === 'FREELANCER' && !cr.freelancerApproved));
          return (
            <Card key={cr.id} className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{cr.id}: {cr.title}</h4>
                <Badge variant={cr.status === 'APPROVED' ? 'success' : cr.status === 'REJECTED' ? 'danger' : 'warning'} size="sm">
                  {cr.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{cr.description}</p>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                <span>Cost: +₹{cr.additionalCost.toLocaleString()}</span>
                <span>Schedule: +{cr.additionalDays} days</span>
                <span>Client Signoff: {cr.clientApproved ? 'Yes' : 'Pending'}</span>
                <span>Freelancer Signoff: {cr.freelancerApproved ? 'Yes' : 'Pending'}</span>
              </div>
              {canApprove && (
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="primary" onClick={() => respondChangeRequest(cr.id, userRoleKey, true)}>
                    Approve &amp; Amend Baseline
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => respondChangeRequest(cr.id, userRoleKey, false)}>
                    Reject
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </MonitoringLayout>
  );
};
