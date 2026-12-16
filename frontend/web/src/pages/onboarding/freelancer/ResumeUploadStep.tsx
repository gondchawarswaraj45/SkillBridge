import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, SkipForward, Sparkles } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { FileUpload, UploadedFileItem } from '@/components/ui/FileUpload';
import { Button } from '@/components/ui/Button';
import { aiService } from '@/services/ai.service';

export const ResumeUploadStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();

  const [files, setFiles] = useState<UploadedFileItem[]>(() =>
    freelancerDraft.resumeFileName
      ? [
          {
            id: 'res-initial',
            name: freelancerDraft.resumeFileName,
            size: freelancerDraft.resumeSize || '412 KB',
            type: 'application/pdf',
          },
        ]
      : []
  );

  const handleFilesChange = (nextFiles: UploadedFileItem[]) => {
    setFiles(nextFiles);
    const first = nextFiles[0];
    updateFreelancerDraft({
      resumeFileName: first ? first.name : '',
      resumeSize: first ? first.size : '',
      resumeSkipped: false,
    });
  };

  const handleAnalyze = async () => {
    const resumeSeedText = [
      freelancerDraft.fullName,
      freelancerDraft.professionalTitle,
      freelancerDraft.bio,
      freelancerDraft.primarySkills.join(', '),
      freelancerDraft.technicalSkills.join(', '),
      files[0]?.name || freelancerDraft.resumeFileName || 'Resume.pdf',
    ].join(' ');

    const { data: analysis } = await aiService.analyzeResume(
      resumeSeedText,
      freelancerDraft.professionalTitle || 'Full Stack Engineer'
    );

    updateFreelancerDraft({
      resumeFileName: files[0]?.name || freelancerDraft.resumeFileName || 'Candidate_Resume.pdf',
      resumeSkipped: false,
      resumeAnalysis: analysis,
    });

    navigate('/freelancer/onboarding/resume-analysis');
  };

  const handleSkip = () => {
    updateFreelancerDraft({ resumeSkipped: true });
    navigate('/freelancer/onboarding/portfolio');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={5}
      title="Resume Upload"
      subtitle="Upload your PDF, DOC, or DOCX resume to unlock automated AI scoring and skill extraction."
    >
      <div className="space-y-6">
        <FileUpload
          label="Upload Resume (PDF, DOC, DOCX)"
          accept=".pdf,.doc,.docx"
          multiple={false}
          files={files}
          onChange={handleFilesChange}
          helperText="Accepted formats: PDF, DOC, DOCX up to 10 MB"
        />

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
          <FileText className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
          <p>
            Our AI Resume Analyzer inspects extracted skills, keywords, ATS readiness score, strengths, and actionable
            missing metrics—without sending external API keys from your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/experience')}>
            Back
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="ghost" onClick={handleSkip}>
              <SkipForward className="w-4 h-4" /> Skip for now
            </Button>
            <Button type="button" variant="primary" size="lg" onClick={handleAnalyze}>
              <Sparkles className="w-4 h-4" /> Analyze Resume with AI <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </OnboardingShell>
  );
};
