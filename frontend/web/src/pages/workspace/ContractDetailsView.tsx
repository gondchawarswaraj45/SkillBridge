import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Download,
  FileCheck2,
  Layers,
  MessageSquare,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { milestoneStatusMeta } from '@/components/workspace/MilestoneCard';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';

export const ContractDetailsView: React.FC = () => {
  const { portalRole, contract, basePath, contractMilestones } = useWorkspaceScope();

  const handleDownloadContract = () => {
    const milestoneLines = contractMilestones
      .map((m) => `  - Milestone ${m.num}: ${m.title} | $${m.amount.toLocaleString()} | ${m.status} | ${m.date}`)
      .join('\n');

    const content = [
      `SKILLBRIDGE ESCROW CONTRACT BRIEF (#${contract.id})`,
      `=================================================`,
      `Project Title : ${contract.title}`,
      `Client        : ${contract.clientName}`,
      `Specialist    : ${contract.freelancerName} (${contract.freelancerRole})`,
      `Status        : ${contract.status}`,
      `Total Budget  : $${contract.amount.toLocaleString()} USD`,
      `Escrow Locked : $${contract.escrowLocked.toLocaleString()} USD`,
      `Start Date    : ${contract.startedAt}`,
      `End Date      : ${contract.dueDate}`,
      ``,
      `SCOPE SUMMARY`,
      contract.scopeSummary || 'Full-stack delivery backed by SkillBridge escrow milestones.',
      ``,
      `PAYMENT TERMS`,
      contract.paymentTerms || 'Escrow funded prior to milestone work start; released upon deliverable approval.',
      ``,
      `MILESTONE SCHEDULE`,
      milestoneLines,
    ].join('\n');

    triggerTextDownload(`SkillBridge_Contract_${contract.id}.txt`, content);
  };

  return (
    <WorkspaceShell activeSection="contract">
      <div className="space-y-6">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={contract.status === 'COMPLETED' ? 'success' : 'primary'} size="sm">
                  {contract.status} CONTRACT
                </Badge>
                <Badge variant="outline" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1 text-emerald-500" /> Escrow Protected
                </Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {contract.title}
              </h2>
              <p className="text-xs text-slate-500">Contract Reference #{contract.id}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleDownloadContract} className="gap-1.5">
                <Download className="w-4 h-4" /> Download Contract
              </Button>
              <Link to={`${basePath}/milestones`}>
                <Button variant="primary" size="sm" className="gap-1.5">
                  <Layers className="w-4 h-4" /> View Milestones
                </Button>
              </Link>
              <Link to={`/${portalRole}/messages`}>
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <MessageSquare className="w-4 h-4" />{' '}
                  {portalRole === 'client' ? 'Contact Freelancer' : 'Contact Client'}
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-brand-500" /> Client Party
              </p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{contract.clientName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verified Enterprise Organization · Escrow Funding Account Active
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-500" /> Freelancer Party
              </p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{contract.freelancerName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{contract.freelancerRole}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-400">Total Contract Value</span>
              <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400">
                ${contract.amount.toLocaleString()} USD
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-400">Contract Timeline</span>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-4 h-4 text-brand-500" /> {contract.startedAt} → {contract.dueDate}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-400">Protected Escrow Held</span>
              <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                ${contract.escrowLocked.toLocaleString()} USD
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Project Scope</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {contract.scopeSummary ||
                  'Delivery of architecture documentation, REST services, responsive React frontend components, automated unit tests, and final production handoff.'}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Payment &amp; Escrow Terms</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {contract.paymentTerms ||
                  'Funds are deposited per milestone into SkillBridge Escrow before execution begins. Upon client approval of deliverables, escrow funds release immediately to the freelancer wallet.'}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-brand-500" /> Milestone Structure ({contractMilestones.length})
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              {contractMilestones.map((m) => {
                const meta = milestoneStatusMeta(m.status);
                return (
                  <div
                    key={m.num}
                    className="p-4 bg-white dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-slate-900 dark:text-white">
                        Milestone {m.num}: {m.title}
                      </p>
                      <p className="text-slate-500 mt-0.5">{m.date}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant={meta.variant} size="sm">{meta.label}</Badge>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        ${m.amount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
