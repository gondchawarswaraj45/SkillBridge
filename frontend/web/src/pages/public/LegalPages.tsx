import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Cookie, CreditCard, FileText, Lock, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const LEGAL_NAV = [
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Cookie Policy', href: '/cookies' },
  { label: 'Refund Policy', href: '/refund-policy' },
  { label: 'Payment Policy', href: '/payment-policy' },
  { label: 'Community Guidelines', href: '/community-guidelines' },
  { label: 'Platform Security', href: '/security' },
];

interface LegalDocProps {
  title: string;
  badge: string;
  updated: string;
  icon: React.ReactNode;
  intro: string;
  clauses: { heading: string; body: string }[];
}

const LegalDocumentShell: React.FC<LegalDocProps> = ({
  title,
  badge,
  updated,
  icon,
  intro,
  clauses,
}) => {
  const location = useLocation();

  return (
    <PublicLayout>
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <BackButton />

        <div className="flex flex-wrap gap-2">
          {LEGAL_NAV.map((item) => {
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-400'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <Card className="p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {icon}
              </div>
              <div>
                <Badge variant="primary" size="sm">{badge}</Badge>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{title}</h1>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-400">Effective: {updated}</span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{intro}</p>

          <div className="space-y-4">
            {clauses.map((clause) => (
              <div
                key={clause.heading}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1.5"
              >
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  {clause.heading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                  {clause.body}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
};

export const TermsPage: React.FC = () => (
  <LegalDocumentShell
    title="Terms and Conditions"
    badge="Legal Agreement"
    updated="Nov 2026"
    icon={<FileText className="w-6 h-6 text-brand-500" />}
    intro="These Terms govern your access to SkillBridge services, marketplace matching, escrow contracts, and workspace tools."
    clauses={[
      {
        heading: '1. Role Accountability & Verified Registration',
        body: 'Public registration permits Client and Freelancer accounts only. Users must provide accurate identity, portfolio, and organizational records.',
      },
      {
        heading: '2. On-Platform Contracting & Milestone Integrity',
        body: 'All contracts initiated via SkillBridge must flow through milestone escrow. Off-platform solicitation violates marketplace policy and triggers governance review.',
      },
      {
        heading: '3. Intellectual Property Ownership',
        body: 'Upon full milestone approval and escrow payment release, agreed project deliverables transfer according to contract terms.',
      },
    ]}
  />
);

export const PrivacyPage: React.FC = () => (
  <LegalDocumentShell
    title="Privacy Policy"
    badge="Data Protection"
    updated="Nov 2026"
    icon={<Lock className="w-6 h-6 text-indigo-500" />}
    intro="SkillBridge collects only the profile, resume, portfolio, and payment verification metadata required to match talent, process escrows, and protect user accounts."
    clauses={[
      {
        heading: '1. Workspace & Message Confidentiality',
        body: 'Project workspace files, Kanban tasks, and chat threads remain isolated to contract participants and authorized dispute mediators.',
      },
      {
        heading: '2. AI Processing Safeguards',
        body: 'Resume analyses, proposal feedback, and scam checks operate strictly within user session boundaries and never expose credentials or external API keys.',
      },
      {
        heading: '3. User Data Controls',
        body: 'Account holders may export invoices, update profile visibility, or initiate account deletion from Settings at any time.',
      },
    ]}
  />
);

export const CookiePolicyPage: React.FC = () => (
  <LegalDocumentShell
    title="Cookie Policy"
    badge="Browser Storage"
    updated="Nov 2026"
    icon={<Cookie className="w-6 h-6 text-amber-500" />}
    intro="SkillBridge uses essential session storage and preference tokens to maintain authentication state, light/dark themes, and interface language selections."
    clauses={[
      {
        heading: '1. Strictly Necessary Session Storage',
        body: 'Stores encrypted/namespaced session identifiers, Remember Me selections, and RBAC guard state across reloads.',
      },
      {
        heading: '2. Preference Persistence',
        body: 'Preserves your theme choice (Light/Dark) and selected localization preferences (`en`, `es`, `fr`, `hi`, `de`).',
      },
    ]}
  />
);

export const RefundPolicyPage: React.FC = () => (
  <LegalDocumentShell
    title="Refund Policy"
    badge="Escrow Refunds"
    updated="Nov 2026"
    icon={<RefreshCw className="w-6 h-6 text-emerald-500" />}
    intro="Milestone escrow funds remain returnable to the client whenever work is cancelled prior to deliverable submission or resolved in favor of a refund during arbitration."
    clauses={[
      {
        heading: '1. Unstarted Funded Milestones',
        body: 'If both parties agree to cancel an active milestone before deliverables are submitted, escrowed funds return to the client wallet.',
      },
      {
        heading: '2. Governance Dispute Resolution',
        body: 'Admin arbitrators inspect milestone requirements, Kanban activity, and revision history before issuing full or split escrow settlements.',
      },
    ]}
  />
);

export const PaymentPolicyPage: React.FC = () => (
  <LegalDocumentShell
    title="Payment Policy"
    badge="Financial Governance"
    updated="Nov 2026"
    icon={<CreditCard className="w-6 h-6 text-blue-500" />}
    intro="Payments on SkillBridge operate via strict milestone escrow funding, verified release triggers, and configurable transparent fee schedules."
    clauses={[
      {
        heading: '1. Milestone Escrow Lifecycle',
        body: 'Milestones progress sequentially through PENDING -> FUNDED -> IN PROGRESS -> SUBMITTED -> APPROVED -> PAYMENT RELEASED.',
      },
      {
        heading: '2. Freelancer Withdrawals',
        body: 'Available wallet balances can be withdrawn via configured bank/payout rails with verifiable transaction IDs and downloadable invoices.',
      },
    ]}
  />
);

export const CommunityGuidelinesPage: React.FC = () => (
  <LegalDocumentShell
    title="Community Guidelines"
    badge="Marketplace Conduct"
    updated="Nov 2026"
    icon={<Users className="w-6 h-6 text-accent-500" />}
    intro="SkillBridge thrives on professional honesty, clear technical feedback, authentic skills representation, and respectful collaboration."
    clauses={[
      {
        heading: '1. Authentic Representation',
        body: 'Freelancers and clients must accurately present identities, project budgets, and original portfolio work without plagiarized repositories.',
      },
      {
        heading: '2. Zero Harassment & Zero Off-Platform Evasion',
        body: 'Respectful project communication is mandatory; off-platform fee bypassing or phishing solicitation leads to permanent account suspension.',
      },
    ]}
  />
);

export const SecurityPage: React.FC = () => (
  <LegalDocumentShell
    title="Trust, Escrow & Platform Security"
    badge="Security Architecture"
    updated="Nov 2026"
    icon={<ShieldCheck className="w-6 h-6 text-emerald-500" />}
    intro="SkillBridge protects every contract with layered security controls across authentication, escrow custody, RBAC boundaries, and automated fraud detection."
    clauses={[
      {
        heading: '1. Stateless JWT & Role-Based Guarding',
        body: 'Client, Freelancer, and Admin workspaces isolate routes and permissions via explicit RBAC validation.',
      },
      {
        heading: '2. Automated AI Fraud & Scam Scanning',
        body: 'Heuristic analyzers inspect briefs, chat threads, and account activity to flag off-platform payment attempts and duplicate accounts.',
      },
      {
        heading: '3. Immutable Audit Logging',
        body: 'Administrative actions, verification approvals, suspensions, and dispute resolutions write tamper-evident records to Admin Audit Logs.',
      },
    ]}
  />
);
