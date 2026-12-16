import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  HelpCircle,
  Search,
  Ticket,
  Plus,
  MessageSquare,
  Paperclip,
  Send,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, SupportTicketCategory } from '@/context/AppContext';
import { zodFormResolver } from '@/utils/zodResolver';
import { supportTicketSchema, type SupportTicketFormData } from '@skillbridge/shared';

const SupportShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser } = useApp();
  if (isAuthenticated && currentUser.role === 'ADMIN') return <AdminLayout>{children}</AdminLayout>;
  if (isAuthenticated) {
    return (
      <DashboardLayout role={currentUser.role === 'CLIENT' ? 'client' : 'freelancer'}>
        {children}
      </DashboardLayout>
    );
  }
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {children}
      </main>
      <Footer />
    </div>
  );
};

const HELP_CATEGORIES = [
  {
    title: 'Getting Started',
    summary: 'Onboarding steps, role switching, portfolio setup, and client hiring workflows.',
    articles: ['How to verify your account', 'Completing Freelancer vs Client onboarding', 'Switching roles securely'],
  },
  {
    title: 'Account Management',
    summary: 'Updating credentials, two-factor authentication, active device sessions, and data exports.',
    articles: ['Enabling 2FA protection', 'Connecting GitHub & Google Calendar', 'Managing privacy visibility'],
  },
  {
    title: 'Project Management',
    summary: 'Kanban workflows, milestone submissions, deliverable revisions, and contract completion.',
    articles: ['Structuring milestones before kickoff', 'Submitting deliverables inside Workspace', 'Handling change revisions'],
  },
  {
    title: 'Payments & Escrow',
    summary: 'Milestone escrow locks, fee calculation, bank withdrawals, refunds, and downloadable invoices.',
    articles: ['How SkillBridge Milestone Escrow works', 'Withdrawal clearance windows', 'Viewing PDF/Text receipts'],
  },
  {
    title: 'AI Features',
    summary: 'Resume parsing, ATS optimization, AI scope generation, matching scores, and scam risk diagnostics.',
    articles: ['Improving your ATS Resume Match score', 'Generating AI project milestone splits', 'Interpreting AI Risk Scores'],
  },
  {
    title: 'Security & Trust',
    summary: 'Off-platform phishing warnings, reporting suspicious clients/talent, and Admin dispute arbitration.',
    articles: ['Recognizing Telegram / off-platform wire traps', 'Filing incident evidence via /report', 'Dispute escrow split rules'],
  },
];

export const HelpCenterPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_CATEGORIES;
    return HELP_CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.articles.some((a) => a.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <SupportShell>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <Badge variant="primary" size="sm">
              <HelpCircle className="w-3.5 h-3.5 mr-1" /> SkillBridge Knowledge Base
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Help &amp; Support Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Browse step-by-step workspace guides, open support tickets, or message live concierge support.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/support">
              <Button variant="outline" size="sm"><Ticket className="w-3.5 h-3.5" /> Support Tickets</Button>
            </Link>
            <Link to="/support/new">
              <Button variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Create Ticket</Button>
            </Link>
            <Link to="/support/chat">
              <Button variant="secondary" size="sm"><MessageSquare className="w-3.5 h-3.5" /> Live Chat</Button>
            </Link>
          </div>
        </div>

        <Card className="p-4">
          <div className="relative max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search help articles (escrow, AI tools, 2FA, contracts)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSections.map((sec) => (
            <Card key={sec.title} className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{sec.title}</h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{sec.summary}</p>
              <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                {sec.articles.map((art) => (
                  <li key={art} className="flex items-center gap-1.5">
                    <span className="text-brand-500 font-bold">•</span> {art}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </SupportShell>
  );
};

export const SupportTicketsPage: React.FC = () => {
  const { supportTickets } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');

  const visible = supportTickets.filter((t) => filter === 'ALL' || t.status === filter);

  return (
    <SupportShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-6 h-6 text-brand-500" /> My Support Tickets ({supportTickets.length})
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/support/chat"><Button size="sm" variant="outline">Live Support Chat</Button></Link>
            <Link to="/support/new"><Button size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> New Ticket</Button></Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={filter === tab ? 'primary' : 'outline'}
              onClick={() => setFilter(tab)}
            >
              {tab.replace(/_/g, ' ')}
            </Button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState title="No Support Tickets Here" description="Create a new support request if you need assistance." />
        ) : (
          <div className="space-y-3">
            {visible.map((t) => (
              <Card key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{t.id}</span>
                    <Badge
                      variant={t.status === 'RESOLVED' ? 'success' : t.status === 'IN_PROGRESS' ? 'primary' : 'warning'}
                      size="sm"
                    >
                      {t.status.replace(/_/g, ' ')}
                    </Badge>
                    <Badge variant="neutral" size="sm">{t.category.replace(/_/g, ' ')}</Badge>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.subject}</h3>
                  <p className="text-xs text-slate-500">{t.createdAt} · {t.messages.length} messages</p>
                </div>
                <Link to={`/support/${t.id}`}>
                  <Button size="sm" variant="outline">Open Thread →</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </SupportShell>
  );
};

export const CreateSupportTicketPage: React.FC = () => {
  const navigate = useNavigate();
  const { createSupportTicket } = useApp();
  const [attachments, setAttachments] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupportTicketFormData>({
    resolver: zodFormResolver(supportTicketSchema),
    defaultValues: {
      category: 'PAYMENTS_ESCROW',
      subject: '',
      description: '',
    },
  });

  const onSubmit = (data: SupportTicketFormData) => {
    const id = createSupportTicket({
      category: data.category as SupportTicketCategory,
      subject: data.subject.trim(),
      description: data.description.trim(),
      attachments,
    });
    navigate(`/support/${id}`);
  };

  return (
    <SupportShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Create Support Ticket</h1>
          <p className="text-xs text-slate-500">Submit your question with attachments for fast billing or engineering follow-up.</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1">Issue Category</label>
              <select
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
                {...register('category')}
              >
                <option value="PAYMENTS_ESCROW">Payments, Escrow &amp; Withdrawals</option>
                <option value="ACCOUNT">Account, KYC &amp; Security</option>
                <option value="PROJECTS">Projects &amp; Workspace</option>
                <option value="AI_TOOLS">AI Features &amp; Scoring</option>
                <option value="SECURITY">Scam Report / Trust Escalation</option>
                <option value="TECHNICAL">Technical Bug Report</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Subject</label>
              <input
                type="text"
                placeholder="Brief summary of your issue..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                {...register('subject')}
              />
              {errors.subject && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">
                  {errors.subject.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Description</label>
              <textarea
                rows={4}
                placeholder="Include contract ID, transaction ref, or steps to reproduce..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-500">
                Attachments: {attachments.length ? attachments.join(', ') : 'None'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setAttachments((p) => Array.from(new Set([...p, 'screenshot_log.png'])))
                }
                className="font-bold text-brand-500 hover:underline"
              >
                + Attach Screenshot
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate('/support')}>Cancel</Button>
              <Button type="submit" variant="primary">Submit Ticket</Button>
            </div>
          </form>
        </Card>
      </div>
    </SupportShell>
  );
};

export const SupportTicketDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { supportTickets, replyToSupportTicket, resolveSupportTicket } = useApp();
  const [reply, setReply] = useState('');

  const ticket = supportTickets.find((t) => t.id === id);

  if (!ticket) {
    return (
      <SupportShell>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Ticket Not Found"
            actionLabel="All Tickets"
            onAction={() => navigate('/support')}
          />
        </div>
      </SupportShell>
    );
  }

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    replyToSupportTicket(ticket.id, reply);
    setReply('');
  };

  return (
    <SupportShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">{ticket.id}</span>
              <Badge variant={ticket.status === 'RESOLVED' ? 'success' : 'warning'} size="sm">
                {ticket.status.replace(/_/g, ' ')}
              </Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{ticket.subject}</h1>
          </div>

          {ticket.status !== 'RESOLVED' && (
            <Button size="sm" variant="success" onClick={() => resolveSupportTicket(ticket.id)}>
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
            </Button>
          )}
        </div>

        <Card className="p-6 space-y-4">
          <div className="space-y-3">
            {ticket.messages.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-xl text-xs space-y-1 ${
                  m.sender === 'USER'
                    ? 'bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 ml-6'
                    : 'bg-slate-50 dark:bg-slate-800/70 mr-6'
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span>{m.senderName}</span>
                  <span className="text-slate-400">{m.time}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-200">{m.text}</p>
              </div>
            ))}
          </div>

          {ticket.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {ticket.attachments.map((att) => (
                <span key={att} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]">
                  <Paperclip className="w-3 h-3" /> {att}
                </span>
              ))}
            </div>
          )}

          <form onSubmit={handleReply} className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              placeholder="Write follow-up reply..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <Button type="submit" size="sm" variant="primary">
              <Send className="w-3.5 h-3.5" /> Send
            </Button>
          </form>
        </Card>
      </div>
    </SupportShell>
  );
};

export const SupportChatPage: React.FC = () => {
  const { supportChatMessages, sendSupportChatMessage } = useApp();
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendSupportChatMessage(input);
    setInput('');
  };

  return (
    <SupportShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <div className="flex items-center gap-2">
            <Badge variant="success" size="sm">Concierge Online</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-brand-500" /> Live Helpdesk Chat
          </h1>
        </div>

        <Card className="p-6 space-y-4">
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {supportChatMessages.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                  m.sender === 'USER'
                    ? 'bg-brand-600 text-white ml-10'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 mr-10'
                }`}
              >
                <div className="flex justify-between opacity-80 font-bold text-[10px]">
                  <span>{m.senderName}</span>
                  <span>{m.time}</span>
                </div>
                <p className="leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {['How does Escrow release work?', 'How do I report a scam brief?'].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendSupportChatMessage(q)}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/40"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              placeholder="Ask SkillBridge Support..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <Button type="submit" size="sm" variant="primary">
              <Send className="w-3.5 h-3.5" /> Send
            </Button>
          </form>
        </Card>
      </div>
    </SupportShell>
  );
};
