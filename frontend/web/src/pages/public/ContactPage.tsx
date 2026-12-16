import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2, HelpCircle, Mail, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { usePlatform } from '@/context/PlatformContext';
import { useToast } from '@/context/ToastContext';
import { zodFormResolver } from '@/utils/zodResolver';
import { contactSchema, type ContactFormData } from '@skillbridge/shared';

export const ContactPage: React.FC = () => {
  const { platformSettings, addNotification } = usePlatform();
  const toast = useToast();
  const [submittedData, setSubmittedData] = useState<ContactFormData | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodFormResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = (data: ContactFormData) => {
    addNotification({
      category: 'SYSTEM',
      title: 'Support Inquiry Logged',
      description: `Ticket "${data.subject}" received from ${data.email}.`,
      link: '/support',
    });
    toast.success('Message Sent', 'Our team received your inquiry and will reply shortly.');
    setSubmittedData(data);
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <BackButton />

        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="primary" size="md">24/7 Support Desk</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Contact SkillBridge
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Have questions about enterprise onboarding, escrow safety, or your workspace? Send us a message directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Card className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            {submittedData ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Inquiry Received!</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Thank you, <span className="font-bold">{submittedData.name}</span>. Your support inquiry regarding
                  &ldquo;{submittedData.subject}&rdquo; has been logged for{' '}
                  <span className="font-bold">{submittedData.email}</span>.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    reset({
                      name: submittedData.name,
                      email: submittedData.email,
                      subject: '',
                      message: '',
                    });
                    setSubmittedData(null);
                  }}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    placeholder="Alex Morgan"
                    error={errors.name?.message}
                    {...register('name')}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="you@company.com"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>
                <Input
                  label="Subject"
                  placeholder="Enterprise hiring / Escrow question / Verification"
                  error={errors.subject?.message}
                  {...register('subject')}
                />
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Share relevant details so our team can assist right away..."
                    className="w-full rounded-xl border border-surface-border dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                    {...register('message')}
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.message.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button type="submit" variant="primary">
                    <Send className="w-4 h-4" /> Submit Message
                  </Button>
                  <Link to="/support">
                    <Button type="button" variant="outline">
                      <HelpCircle className="w-4 h-4" /> Contact Support Center
                    </Button>
                  </Link>
                </div>
              </form>
            )}
          </Card>

          <div className="lg:col-span-5 space-y-5">
            <Card className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-brand-500">
                <Mail className="w-5 h-5" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Direct Email</h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reach our product support specialists anytime:
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">{platformSettings.supportEmail}</p>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-500">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Escrow &amp; Safety Team</h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                For urgent contract disputes or fraud escalation, sign into your portal and submit a prioritized ticket or
                visit our FAQ.
              </p>
              <Link to="/faq" className="inline-block">
                <Button variant="outline" size="sm">
                  <MessageSquare className="w-3.5 h-3.5" /> Browse Help &amp; FAQ
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
