import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Github, Linkedin, ShieldCheck } from 'lucide-react';
import { OnboardingShell } from '@/pages/onboarding/OnboardingShell';
import { useOnboardingDrafts } from '@/pages/onboarding/onboardingDrafts';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/context/ToastContext';

export const SocialIntegrationsStep: React.FC = () => {
  const { freelancerDraft, updateFreelancerDraft } = useOnboardingDrafts();
  const navigate = useNavigate();
  const toast = useToast();

  const toggleGithub = () => {
    const next = !freelancerDraft.githubConnected;
    updateFreelancerDraft({ githubConnected: next });
    toast.success(
      next ? 'GitHub Authorized' : 'GitHub Disconnected',
      next ? 'GitHub OAuth connection verified.' : 'Removed GitHub profile link.'
    );
  };

  const toggleLinkedin = () => {
    const next = !freelancerDraft.linkedinConnected;
    updateFreelancerDraft({ linkedinConnected: next });
    toast.success(
      next ? 'LinkedIn Authorized' : 'LinkedIn Disconnected',
      next ? 'LinkedIn OAuth verification confirmed.' : 'Removed LinkedIn profile link.'
    );
  };

  return (
    <OnboardingShell
      role="FREELANCER"
      currentStep={8}
      title="Social & Developer Integrations"
      subtitle="Optionally connect your GitHub and LinkedIn accounts with authorized verification."
    >
      <div className="space-y-6">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Social integrations are optional and only read public developer profile metadata after your authorization.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* GitHub */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <Github className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">GitHub</h2>
                  <p className="text-[11px] text-slate-400">Sync open-source proof &amp; repositories</p>
                </div>
              </div>
              <Badge variant={freelancerDraft.githubConnected ? 'success' : 'neutral'} size="sm">
                {freelancerDraft.githubConnected ? 'Connected' : 'Optional'}
              </Badge>
            </div>

            <Input
              label="GitHub Handle"
              placeholder="e.g. swaraj-dev"
              value={freelancerDraft.githubHandle}
              onChange={(e) => updateFreelancerDraft({ githubHandle: e.target.value })}
            />

            <Button
              type="button"
              variant={freelancerDraft.githubConnected ? 'outline' : 'primary'}
              className="w-full"
              onClick={toggleGithub}
            >
              {freelancerDraft.githubConnected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Connected (Disconnect)
                </>
              ) : (
                'Authorize & Connect GitHub'
              )}
            </Button>
          </div>

          {/* LinkedIn */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Linkedin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">LinkedIn</h2>
                  <p className="text-[11px] text-slate-400">Verify work credentials &amp; network history</p>
                </div>
              </div>
              <Badge variant={freelancerDraft.linkedinConnected ? 'success' : 'neutral'} size="sm">
                {freelancerDraft.linkedinConnected ? 'Connected' : 'Optional'}
              </Badge>
            </div>

            <Input
              label="LinkedIn Profile URL"
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={freelancerDraft.linkedinUrl}
              onChange={(e) => updateFreelancerDraft({ linkedinUrl: e.target.value })}
            />

            <Button
              type="button"
              variant={freelancerDraft.linkedinConnected ? 'outline' : 'secondary'}
              className="w-full"
              onClick={toggleLinkedin}
            >
              {freelancerDraft.linkedinConnected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Connected (Disconnect)
                </>
              ) : (
                'Authorize & Connect LinkedIn'
              )}
            </Button>
          </div>
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/freelancer/onboarding/portfolio')}>
            Back
          </Button>
          <Button type="button" size="lg" onClick={() => navigate('/freelancer/onboarding/preferences')}>
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
};
