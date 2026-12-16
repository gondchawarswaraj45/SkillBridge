import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  FileText,
  FolderGit2,
  Github,
  Linkedin,
  MapPin,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const ProfilePreviewStep: React.FC = () => {
  const { freelancerDraft } = useOnboardingDrafts();
  const { updateFreelancerProfile } = useApp();
  const { sessionUser, setSessionUserState } = useAuth();
  const { addNotification } = usePlatform();
  const toast = useToast();
  const navigate = useNavigate();

  const allSkills = Array.from(
    new Set([
      ...freelancerDraft.primarySkills,
      ...freelancerDraft.secondarySkills,
      ...freelancerDraft.technicalSkills,
    ])
  );

  const handlePublish = () => {
    updateFreelancerProfile({
      fullName: freelancerDraft.fullName,
      email: freelancerDraft.contactEmail,
      professionalTitle: freelancerDraft.professionalTitle,
      description: freelancerDraft.bio,
      hourlyRate: freelancerDraft.hourlyRate,
      experienceYears: freelancerDraft.experienceYears,
      availability: freelancerDraft.availability,
      location: freelancerDraft.location,
      skills: allSkills,
      resumeFileName: freelancerDraft.resumeFileName || 'Verified_Resume.pdf',
      githubUrl: freelancerDraft.githubConnected
        ? `https://github.com/${freelancerDraft.githubHandle || 'skillbridge'}`
        : '',
      linkedinUrl: freelancerDraft.linkedinConnected ? freelancerDraft.linkedinUrl : '',
      portfolio: freelancerDraft.portfolioItems.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        url: p.liveUrl || p.githubUrl || 'https://skillbridge.dev',
      })),
    });

    if (sessionUser) {
      setSessionUserState({ ...sessionUser, onboardingCompleted: true }, true);
    }

    addNotification({
      category: 'SYSTEM',
      title: 'Freelancer Profile Published',
      description: 'Your public profile is live and active for AI project recommendations.',
      link: '/freelancer/profile',
    });

    toast.success('Profile Published!', 'Welcome to your live Freelancer Dashboard.');
    navigate('/freelancer/dashboard');
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={10}
      title="Public Profile Preview"
      subtitle="Review how clients will see your profile across search results and AI matching shortlists."
    >
      <div className="space-y-6">
        {/* Summary Card */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {freelancerDraft.avatarUrl ? (
              <img
                src={freelancerDraft.avatarUrl}
                alt={freelancerDraft.fullName}
                className="w-16 h-16 rounded-2xl object-cover"
              />
            ) : (
              <Avatar name={freelancerDraft.fullName} size="xl" status="online" />
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {freelancerDraft.fullName}
                </h2>
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Ready to Publish
                </Badge>
              </div>
              <p className="text-xs sm:text-sm font-bold text-brand-600 dark:text-brand-400">
                {freelancerDraft.professionalTitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {freelancerDraft.location}
                </span>
                <span>·</span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  ${freelancerDraft.hourlyRate}/hr
                </span>
                <span>·</span>
                <span>{freelancerDraft.workingHours} ({freelancerDraft.workMode})</span>
              </div>
            </div>
          </div>

          <Badge variant="primary" size="md">
            {freelancerDraft.availability}
          </Badge>
        </div>

        {/* Bio & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              About &amp; Preferences
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {freelancerDraft.bio || 'Engineering specialist committed to high-quality milestone delivery.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Preferred Budget: <span className="font-bold text-slate-800 dark:text-slate-200">{freelancerDraft.preferredBudget}</span>
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Verified Stack ({allSkills.length} Skills)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {allSkills.map((skill) => (
                <Badge key={skill} variant="neutral" size="sm">
                  {skill}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-xs pt-2">
              {freelancerDraft.resumeAnalysis && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                  <FileText className="w-3.5 h-3.5" /> AI Resume Score: {freelancerDraft.resumeAnalysis.score}/100
                </span>
              )}
              {freelancerDraft.githubConnected && (
                <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200">
                  <Github className="w-3.5 h-3.5" /> GitHub Connected
                </span>
              )}
              {freelancerDraft.linkedinConnected && (
                <span className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400">
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn Connected
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Experience & Portfolio Count */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
            <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {freelancerDraft.employments.length} Employment &amp; {freelancerDraft.educations.length} Education Records
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {freelancerDraft.employments[0]?.title} at {freelancerDraft.employments[0]?.company}
            </p>
          </div>
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
            <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FolderGit2 className="w-4 h-4 text-brand-500" />
              {freelancerDraft.portfolioItems.length} Portfolio Case Studies
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {freelancerDraft.portfolioItems[0]?.title || 'Ready to display to prospective clients'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/personal')}>
              <Edit3 className="w-4 h-4" /> Edit Profile
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/freelancer/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
          <Button type="button" size="lg" onClick={handlePublish}>
            <Rocket className="w-4 h-4" /> Publish Profile
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
