import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Star, Send } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';
import { zodFormResolver } from '@/utils/zodResolver';
import { reviewSubmitSchema, type ReviewSubmitFormData } from '@skillbridge/shared';

const StarRow: React.FC<{
  label: string;
  value: number;
  onChange: (n: number) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
    <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">{label}</span>
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-1 hover:scale-110 transition-transform"
          aria-label={`${label} ${star} stars`}
        >
          <Star
            className={`w-5 h-5 ${
              star <= value
                ? 'text-amber-400 fill-amber-400'
                : 'text-slate-300 dark:text-slate-700'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-extrabold text-slate-500 w-8 text-right">{value}.0</span>
    </div>
  </div>
);

export const SubmitReviewPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { currentUser, contracts, submitReview } = useApp();
  const { addNotification } = usePlatform();

  const contract = contracts.find((c) => String(c.id) === projectId) || contracts[0];
  const isClient = currentUser.role === 'CLIENT';
  const defaultTargetRole: 'FREELANCER' | 'CLIENT' = isClient ? 'FREELANCER' : 'CLIENT';
  const defaultRecipientName = isClient
    ? contract?.freelancerName || 'Swaraj Gondchawar'
    : contract?.clientName || 'Apex Financial Labs';

  const [overallRating, setOverallRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [workQualityRating, setWorkQualityRating] = useState(5);
  const [timelinessRating, setTimelinessRating] = useState(5);
  const [professionalismRating, setProfessionalismRating] = useState(5);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewSubmitFormData>({
    resolver: zodFormResolver(reviewSubmitSchema),
    defaultValues: { feedback: '' },
  });

  const role: 'freelancer' | 'client' | 'admin' = isClient ? 'client' : 'freelancer';

  const onSubmit = (data: ReviewSubmitFormData) => {
    const revId = submitReview({
      contractId: contract?.id ?? 1,
      projectTitle: contract?.title ?? 'SkillBridge Project Engagement',
      targetRole: defaultTargetRole,
      recipientName: defaultRecipientName,
      overallRating,
      communicationRating,
      workQualityRating,
      timelinessRating,
      professionalismRating,
      feedback: data.feedback.trim(),
    });
    addNotification({
      category: 'PROJECTS',
      title: 'New Contract Review Published',
      description: `${currentUser.name} published a multi-criteria review for ${defaultRecipientName}.`,
      link: `/reviews/${revId}`,
    });
    navigate(`/reviews/${revId}`);
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <Badge variant="warning" size="sm">Contract Feedback &amp; Rating</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Submit Performance Review
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Contract: <span className="font-bold">{contract?.title || `Project #${projectId}`}</span> · Reviewing{' '}
            <span className="font-bold">{defaultRecipientName}</span>
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {errors.feedback && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                {errors.feedback.message}
              </div>
            )}

            <div className="space-y-1">
              <StarRow label="Overall Rating" value={overallRating} onChange={setOverallRating} />
              <StarRow label="Communication" value={communicationRating} onChange={setCommunicationRating} />
              <StarRow label="Work Quality" value={workQualityRating} onChange={setWorkQualityRating} />
              <StarRow label="Timeliness" value={timelinessRating} onChange={setTimelinessRating} />
              <StarRow label="Professionalism" value={professionalismRating} onChange={setProfessionalismRating} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Written Feedback
              </label>
              <textarea
                rows={4}
                placeholder="Share specific highlights on delivery speed, code quality, milestone readiness, and communication..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
                {...register('feedback')}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Send className="w-3.5 h-3.5" /> Submit Review
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
