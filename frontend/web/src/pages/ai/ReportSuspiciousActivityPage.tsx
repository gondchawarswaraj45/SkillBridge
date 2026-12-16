import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Flag, Upload, X, ShieldAlert, Paperclip } from 'lucide-react';
import { SecurityShell } from '@/pages/ai/SecurityShell';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp, ReportType, SecurityReport } from '@/context/AppContext';
import { aiService, type AiScamAnalysisResult } from '@/services/ai.service';
import { zodFormResolver } from '@/utils/zodResolver';
import { securityReportSchema, type SecurityReportFormData } from '@skillbridge/shared';

const REPORT_TYPE_OPTIONS: { value: ReportType; label: string }[] = [
  { value: 'SCAM_PROJECT', label: 'Scam / Fraudulent Project Brief' },
  { value: 'OFF_PLATFORM_PAYMENT', label: 'Off-Platform Payment Solicitation (Telegram / Crypto)' },
  { value: 'FAKE_PROFILE', label: 'Fake Credentials or Spoofed Identity' },
  { value: 'PLAGIARISM', label: 'Copied / Plagiarized Portfolio Work' },
  { value: 'IMPERSONATION', label: 'Account or Client Impersonation' },
  { value: 'HARASSMENT', label: 'Abuse, Coercion or Policy Violation' },
  { value: 'OTHER', label: 'Other Security Concern' },
];

export const ReportSuspiciousActivityPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { jobs, freelancers, submitSecurityReport } = useApp();

  const initialTargetType =
    (searchParams.get('targetType') as SecurityReport['targetType']) || 'PROJECT';
  const initialTargetName = searchParams.get('targetName') || '';
  const initialSummary = searchParams.get('riskSummary') || '';

  const [evidenceFiles, setEvidenceFiles] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SecurityReportFormData>({
    resolver: zodFormResolver(securityReportSchema),
    defaultValues: {
      reportType: 'SCAM_PROJECT',
      targetType: initialTargetType,
      targetName: initialTargetName,
      description: initialSummary,
    },
  });

  const targetType = watch('targetType');
  const description = watch('description');

  const quickTargets = useMemo(() => {
    if (targetType === 'PROJECT') {
      return jobs.map((j) => `${j.title} (${j.client})`);
    }
    if (targetType === 'USER') {
      return freelancers.map((f) => `${f.name} — ${f.title}`);
    }
    return [];
  }, [targetType, jobs, freelancers]);

  const [liveRiskPreview, setLiveRiskPreview] = useState<AiScamAnalysisResult | null>(null);

  useEffect(() => {
    const clean = description.trim();
    if (!clean) {
      setLiveRiskPreview(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void aiService
        .analyzeProjectScamRisk(clean, 0)
        .then((res) => {
          if (!cancelled) setLiveRiskPreview(res.data);
        })
        .catch(() => {
          // Keep previous risk preview on transient rate-limit
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [description]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files).map((f) => f.name) : [];
    if (selected.length > 0) {
      setEvidenceFiles((prev) => Array.from(new Set([...prev, ...selected])));
    }
  };

  const addSampleEvidence = () => {
    setEvidenceFiles((prev) =>
      Array.from(new Set([...prev, 'chat_screenshot_evidence.png', 'off_platform_url_log.txt']))
    );
  };

  const removeEvidence = (fileName: string) => {
    setEvidenceFiles((prev) => prev.filter((f) => f !== fileName));
  };

  const onSubmit = (data: SecurityReportFormData) => {
    const newId = submitSecurityReport({
      reportType: data.reportType as ReportType,
      targetType: data.targetType,
      targetName: data.targetName.trim(),
      description: data.description.trim(),
      evidenceFiles,
    });
    navigate(`/reports?submitted=${encodeURIComponent(newId)}`);
  };

  const topError = errors.targetName?.message || errors.description?.message;

  return (
    <SecurityShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <BackButton />
          <Badge variant="danger" size="sm">
            <Flag className="w-3.5 h-3.5 mr-1" /> Trust &amp; Safety Escalation
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Report Suspicious Activity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Submitted reports are scored automatically by AI Security and routed immediately to your My Reports tracker and the Admin Moderation Queue.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {topError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                {topError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Report Type
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
                  {...register('reportType')}
                >
                  {REPORT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Category
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
                  {...register('targetType')}
                >
                  <option value="PROJECT">Project Listing</option>
                  <option value="USER">User / Freelancer / Client</option>
                  <option value="MESSAGE">Chat / Direct Message</option>
                  <option value="OTHER">Other Platform Asset</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Reported User / Project Name
              </label>
              {quickTargets.length > 0 && (
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setValue('targetName', e.target.value, { shouldValidate: true });
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
                >
                  <option value="">-- Quick-select existing {targetType.toLowerCase()} --</option>
                  {quickTargets.map((item, idx) => (
                    <option key={idx} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                placeholder="Enter exact user handle, company, or project title..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
                {...register('targetName')}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Incident Description &amp; Context
                </label>
                {liveRiskPreview && (
                  <Badge
                    variant={
                      liveRiskPreview.severity === 'HIGH'
                        ? 'danger'
                        : liveRiskPreview.severity === 'MEDIUM'
                        ? 'warning'
                        : 'neutral'
                    }
                    size="sm"
                  >
                    <ShieldAlert className="w-3 h-3 mr-1" /> AI Triage Score: {liveRiskPreview.riskScore}/100
                  </Badge>
                )}
              </div>
              <textarea
                rows={5}
                placeholder="Describe what happened, include suspicious phrases (e.g. Telegram redirect, free test work, wire transfer), and timeline..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
                {...register('description')}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Evidence Attachments (Screenshots, Chat Exports, PDFs)
                </label>
                <button
                  type="button"
                  onClick={addSampleEvidence}
                  className="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  + Attach Sample Log
                </button>
              </div>

              <label className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-brand-400 cursor-pointer bg-slate-50/70 dark:bg-slate-900/50 transition-colors">
                <Upload className="w-5 h-5 text-slate-400 mb-1.5" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Click to select screenshots or audit files
                </span>
                <span className="text-[11px] text-slate-400">PNG, JPG, PDF, TXT supported</span>
                <input type="file" multiple className="hidden" onChange={handleFileChange} />
              </label>

              {evidenceFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {evidenceFiles.map((fileName) => (
                    <span
                      key={fileName}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-brand-500" />
                      {fileName}
                      <button
                        type="button"
                        onClick={() => removeEvidence(fileName)}
                        className="text-slate-400 hover:text-rose-500"
                        aria-label={`Remove ${fileName}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/reports')}>
                View My Reports
              </Button>
              <Button type="submit" variant="danger">
                <Flag className="w-4 h-4" /> Submit Report
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </SecurityShell>
  );
};
