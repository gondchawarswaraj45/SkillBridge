import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileWarning,
  Flag,
  Search,
  Paperclip,
  ScanSearch,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { SecurityShell } from '@/pages/ai/SecurityShell';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, ReportStatus, SecurityReport } from '@/context/AppContext';

function reportStatusVariant(status: ReportStatus): 'warning' | 'primary' | 'success' | 'neutral' {
  if (status === 'ACTION_TAKEN') return 'success';
  if (status === 'UNDER_REVIEW') return 'primary';
  if (status === 'SUBMITTED') return 'warning';
  return 'neutral';
}

export const MyReportsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const submittedRef = searchParams.get('submitted');
  const { securityReports } = useApp();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ReportStatus>('ALL');
  const [query, setQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<SecurityReport | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return securityReports.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.targetName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.reportType.toLowerCase().includes(q)
      );
    });
  }, [securityReports, statusFilter, query]);

  return (
    <SecurityShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileWarning className="w-6 h-6 text-amber-500" /> My Submitted Reports
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitor live Trust &amp; Safety status, AI risk triage scores, and Admin resolution notes on your incident reports.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/ai-security/project-analysis">
              <Button variant="outline" size="sm">
                <ScanSearch className="w-3.5 h-3.5" /> Project Analyzer
              </Button>
            </Link>
            <Link to="/report">
              <Button variant="danger" size="sm">
                <Flag className="w-3.5 h-3.5" /> New Report
              </Button>
            </Link>
          </div>
        </div>

        {submittedRef && (
          <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-xs text-emerald-800 dark:text-emerald-200">
              <span className="font-extrabold">Report {submittedRef} logged successfully.</span> It is now visible here and synced live inside the Admin Reports queue.
            </div>
          </Card>
        )}

        <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search report ID, target, or summary..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'ACTION_TAKEN', 'DISMISSED'] as const).map((tab) => (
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

        {filtered.length === 0 ? (
          <EmptyState
            title="No reports match this filter"
            description="Submit a suspicious project or account incident report to begin tracking moderation updates."
            actionLabel="Submit Report"
            onAction={() => navigate('/report')}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((rpt) => (
              <Card key={rpt.id} className="p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-500">{rpt.id}</span>
                    <Badge variant={reportStatusVariant(rpt.status)} size="sm">
                      {rpt.status.replace(/_/g, ' ')}
                    </Badge>
                    <Badge variant={rpt.aiSeverity === 'HIGH' ? 'danger' : 'warning'} size="sm">
                      AI Risk: {rpt.aiRiskScore}/100 ({rpt.aiSeverity})
                    </Badge>
                    <Badge variant="primary" size="sm">
                      {rpt.reportType.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-slate-400">{rpt.submittedAt}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {rpt.targetName}{' '}
                      <span className="text-xs font-normal text-slate-400">({rpt.targetType})</span>
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rpt.description}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedReport(rpt)}
                    className="shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect Ticket
                  </Button>
                </div>

                {rpt.evidenceFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {rpt.evidenceFiles.map((file, idx) => (
                      <span
                        key={`${rpt.id}-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                      >
                        <Paperclip className="w-3 h-3" /> {file}
                      </span>
                    ))}
                  </div>
                )}

                {rpt.resolutionNotes && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-extrabold">Admin Review Update:</span> {rpt.resolutionNotes}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {selectedReport && (
        <Modal
          isOpen={!!selectedReport}
          onClose={() => setSelectedReport(null)}
          title={`Report ${selectedReport.id}`}
          description={`${selectedReport.reportType.replace(/_/g, ' ')} · ${selectedReport.submittedAt}`}
        >
          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <p><span className="font-bold">Target:</span> {selectedReport.targetName} ({selectedReport.targetType})</p>
            <p><span className="font-bold">Status:</span> {selectedReport.status.replace(/_/g, ' ')}</p>
            <p><span className="font-bold">AI Severity:</span> {selectedReport.aiRiskScore}/100 ({selectedReport.aiSeverity})</p>
            <p><span className="font-bold">Reporter:</span> {selectedReport.reporterName} ({selectedReport.reporterRole})</p>
            <p><span className="font-bold">Description:</span> {selectedReport.description}</p>
            {selectedReport.resolutionNotes && (
              <p><span className="font-bold">Resolution:</span> {selectedReport.resolutionNotes}</p>
            )}
          </div>
        </Modal>
      )}
    </SecurityShell>
  );
};
