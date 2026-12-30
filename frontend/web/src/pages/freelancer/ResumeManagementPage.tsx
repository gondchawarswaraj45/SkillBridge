import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, FileText, History, Sparkles, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FileUpload, UploadedFileItem } from '@/components/ui/FileUpload';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { aiService, type AiResumeAnalysisResult } from '@/services/ai.service';

export const ResumeManagementPage: React.FC = () => {
  const { freelancerProfile, updateFreelancerProfile } = useApp();
  const { aiHistory, logAiRun } = usePlatform();
  const toast = useToast();

  const [files, setFiles] = useState<UploadedFileItem[]>(() =>
    freelancerProfile.resumeFileName
      ? [
          {
            id: 'res-active',
            name: freelancerProfile.resumeFileName,
            size: '412 KB',
            type: 'application/pdf',
          },
        ]
      : []
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState<AiResumeAnalysisResult | null>(null);
  const [showPrevious, setShowPrevious] = useState(false);

  const previousResumeRuns = aiHistory.filter((item) => item.toolName.includes('Resume'));

  const handleUploadChange = (nextFiles: UploadedFileItem[]) => {
    setFiles(nextFiles);
    const first = nextFiles[0];
    if (first) {
      updateFreelancerProfile({ resumeFileName: first.name });
    }
  };

  const handleDownload = () => {
    if (!freelancerProfile.resumeFileName) {
      toast.info('No Resume Found', 'Upload a resume file first before downloading.');
      return;
    }
    const activeBlobFile = files.find((f) => f.file)?.file;
    if (activeBlobFile) {
      const url = URL.createObjectURL(activeBlobFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeBlobFile.name;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Resume Downloaded', `Saved original file: ${activeBlobFile.name}`);
      return;
    }
    const baseName = freelancerProfile.resumeFileName.replace(/\.[^.]+$/, '');
    const summaryName = `${baseName}_Summary.txt`;
    const content = `SkillBridge Stored Resume Summary\nCandidate: ${freelancerProfile.fullName}\nSource File Reference: ${freelancerProfile.resumeFileName}\nSkills: ${freelancerProfile.skills.join(', ')}\n\nNote: Upload a PDF/DOCX file above to store and download original binary bytes.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = summaryName;
    a.click();
    URL.revokeObjectURL(url);
    toast.info('Downloaded Resume Summary', `No raw binary stored for demo reference; saved ${summaryName}.`);
  };

  const handleAnalyze = async () => {
    try {
      const { data: result, source } = await aiService.analyzeResume(
        `${freelancerProfile.fullName} ${freelancerProfile.professionalTitle} ${freelancerProfile.skills.join(' ')} ${freelancerProfile.description}`,
        freelancerProfile.professionalTitle
      );
      setLatestAnalysis(result);
      logAiRun({
        toolName: 'AI Resume Analyzer',
        route: '/freelancer/ai/resume-analyzer',
        inputSummary: freelancerProfile.resumeFileName || freelancerProfile.professionalTitle,
        score: result.score,
        outputSummary: `[${source}] Score ${result.score}/100 (ATS ${result.atsCompatibility}%) · Detected ${result.detectedSkills.length} verified skills.`,
      });
      toast.success('AI Analysis Complete', `Score: ${result.score}/100 saved to AI History.`);
    } catch (err) {
      toast.error('Analysis Unavailable', err instanceof Error ? err.message : 'Please try again.');
    }
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Resume Management</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload, replace, download, delete, and run AI scoring on your primary CV.
            </p>
          </div>
          <Link to="/freelancer/ai/resume-analyzer">
            <Button variant="secondary" size="sm">
              <Sparkles className="w-3.5 h-3.5" /> Full AI Resume Analyzer
            </Button>
          </Link>
        </div>

        <Card className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Active Resume File</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {freelancerProfile.resumeFileName || 'No resume currently uploaded'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-3.5 h-3.5" /> Download Resume
              </Button>
              <Button variant="primary" size="sm" onClick={handleAnalyze}>
                <Sparkles className="w-3.5 h-3.5" /> Analyze Resume
              </Button>
              {freelancerProfile.resumeFileName && (
                <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="w-3.5 h-3.5" /> Delete Resume
                </Button>
              )}
            </div>
          </div>

          <FileUpload
            label="Upload or Replace Resume (PDF, DOC, DOCX)"
            accept=".pdf,.doc,.docx"
            multiple={false}
            files={files}
            onChange={handleUploadChange}
          />

          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost" size="sm" onClick={() => setShowPrevious((v) => !v)}>
              <History className="w-4 h-4" />
              {showPrevious ? 'Hide Previous Analyses' : `View Previous Analysis (${previousResumeRuns.length})`}
            </Button>
          </div>
        </Card>

        {latestAnalysis && (
          <Card className="p-6 space-y-4 border-t-4 border-t-emerald-500">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Latest AI Resume Diagnostic</h2>
              <Badge variant="success" size="md">
                Score: {latestAnalysis.score}/100 · ATS {latestAnalysis.atsCompatibility}%
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <p className="font-extrabold text-slate-900 dark:text-white">Detected Stack</p>
                <div className="flex flex-wrap gap-1.5">
                  {latestAnalysis.detectedSkills.map((s) => (
                    <Badge key={s} variant="primary" size="sm">{s}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="font-extrabold text-slate-900 dark:text-white">Actionable Improvements</p>
                {latestAnalysis.suggestions.map((tip) => (
                  <p key={tip} className="text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </p>
                ))}
              </div>
            </div>
          </Card>
        )}

        {showPrevious && (
          <Card className="p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Previous Resume Analyses</h2>
            <div className="space-y-2.5">
              {previousResumeRuns.map((run) => (
                <div
                  key={run.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-slate-900 dark:text-white">{run.inputSummary}</p>
                    <p className="text-slate-500 dark:text-slate-400">{run.outputSummary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {typeof run.score === 'number' && <Badge variant="success" size="sm">{run.score}/100</Badge>}
                    <span className="text-slate-400">{run.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete Stored Resume?"
        description="Clients and the AI Resume Analyzer will no longer see your attached resume until you upload a new file."
        confirmLabel="Delete Resume"
        variant="danger"
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          setFiles([]);
          updateFreelancerProfile({ resumeFileName: '' });
          setConfirmDelete(false);
          toast.info('Resume Deleted', 'Active resume cleared from profile.');
        }}
      />
    </DashboardLayout>
  );
};
