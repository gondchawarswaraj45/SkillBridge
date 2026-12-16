export interface AiToolSpec {
  slug: string;
  name: string;
  badge: string;
  shortDesc: string;
  fullDesc: string;
  benefits: string[];
  featuredOnHome: boolean;
  workspaceRoute: string;
  sampleInput: string;
  sampleOutput: string[];
}

export const AI_TOOLS_CATALOG: AiToolSpec[] = [
  {
    slug: 'resume-analyzer',
    name: 'AI Resume Analyzer',
    badge: 'CV Intelligence',
    shortDesc: 'Parses resumes, scores market readiness (0-100), and extracts verified skill graphs.',
    fullDesc:
      'Automatically extracts core frameworks, seniority indicators, project impact metrics, and missing high-demand keywords from PDF/DOCX resumes.',
    benefits: [
      'Instant 0-100 market competitiveness scoring',
      'Automated skill taxonomy extraction',
      'Actionable wording & portfolio improvement prompts',
    ],
    featuredOnHome: true,
    workspaceRoute: '/ai/resume-analyzer',
    sampleInput: 'Senior Full Stack Engineer · React, TypeScript, Spring Boot, MySQL, Docker',
    sampleOutput: [
      'Readiness Score: 92 / 100 (Top 8% in Full Stack Architecture)',
      'Extracted Stack: React, TypeScript, Java 17, Spring Boot, MySQL 8, Docker',
      'Recommendation: Add quantified throughput/latency benchmarks to recent fintech delivery.',
    ],
  },
  {
    slug: 'talent-matching',
    name: 'Smart Talent Matching',
    badge: 'Neural Matcher',
    shortDesc: 'Explains candidate-to-project compatibility across skills, availability, and budget.',
    fullDesc:
      'Matches client briefs against vetted freelancer profiles with transparent sub-scores across stack overlap, historical delivery reliability, and rate fit.',
    benefits: [
      'Multi-factor explainable compatibility percentage',
      'Shortlists vetted talent within seconds',
      'Eliminates manual screening noise',
    ],
    featuredOnHome: true,
    workspaceRoute: '/freelancers',
    sampleInput: 'Need Senior React + Spring Boot Architect for FinTech Escrow Portal ($6k-$8k)',
    sampleOutput: [
      '96% Match: Swaraj Gondchawar — FinTech Architecture, Spring Boot, React, TypeScript',
      '93% Match: Elena Rostova — Cloud-Native APIs, PostgreSQL, Auth Security',
      'Availability Verified: Immediate sprint kickoff ready',
    ],
  },
  {
    slug: 'proposal-assistant',
    name: 'AI Proposal Assistant',
    badge: 'Proposal Coach',
    shortDesc: 'Drafts, polishes, and tailors persuasive proposals mapped to client milestones.',
    fullDesc:
      'Reads project requirements and transforms rough freelancer bullet points into high-converting, structured proposals with clear milestone breakdowns.',
    benefits: [
      'Project-specific tailoring with milestone framing',
      'Grammar, tone, and clarity refinement',
      'Pre-submission proposal quality scoring',
    ],
    featuredOnHome: true,
    workspaceRoute: '/ai/proposal-coach',
    sampleInput: 'Applying for SaaS Dashboard & AI Analytics Suite ($5,000 fixed, 4 weeks)',
    sampleOutput: [
      'Proposal Quality Score: 94 / 100',
      'Suggested Structure: 3 Milestone Splits (25% Wireframes, 45% Core Build, 30% QA & Handover)',
      'Key Hook: Highlight live telemetry charts and accessibility-first component library.',
    ],
  },
  {
    slug: 'project-generator',
    name: 'AI Project Description Generator',
    badge: 'Scoping Engine',
    shortDesc: 'Turns a short idea into structured requirements, deliverables, and skills.',
    fullDesc:
      'Helps clients convert raw concepts into complete engineering briefs with technical stack tags, acceptance criteria, and suggested milestone structures.',
    benefits: [
      'Cuts project scoping time from hours to seconds',
      'Generates clear acceptance criteria per milestone',
      'Recommends accurate skill tags for better bids',
    ],
    featuredOnHome: true,
    workspaceRoute: '/client/post-job',
    sampleInput: 'Build a B2B multi-tenant analytics portal with role-based SSO and billing',
    sampleOutput: [
      'Recommended Scope: RBAC Gateway, Tenant Data Isolation, Recharts Dashboards, Stripe Webhooks',
      'Suggested Tech Stack: React 18, TypeScript, Spring Boot, MySQL, Redis',
      'Milestones Generated: 4 structured escrow phases',
    ],
  },
  {
    slug: 'budget-estimator',
    name: 'AI Budget Estimator',
    badge: 'Cost Forecaster',
    shortDesc: 'Forecasts fair budget bands and complexity tiers from historical marketplace data.',
    fullDesc:
      'Benchmarks scope complexity, seniority requirements, and integration surface area to recommend fair fixed-price or hourly budget ranges.',
    benefits: [
      'Prevents under-budgeted stalled contracts',
      'Compares Low / Standard / Enterprise scope tiers',
      'Suggests balanced milestone funding ratios',
    ],
    featuredOnHome: true,
    workspaceRoute: '/ai/budget-estimator',
    sampleInput: 'Mobile App (Expo) + Spring Boot Backend + Payment Integration',
    sampleOutput: [
      'Estimated Budget Band: $4,200 – $6,800 USD',
      'Complexity Rating: Medium-High (7.4 / 10)',
      'Milestone Split: 20% Discovery · 45% Core App · 20% QA · 15% Store Release',
    ],
  },
  {
    slug: 'career-coach',
    name: 'AI Career Coach',
    badge: 'Skill Roadmap',
    shortDesc: 'Pinpoints high-demand skill gaps and rate growth opportunities for freelancers.',
    fullDesc:
      'Analyzes market demand trends against your current skills and completed contracts to suggest high-ROI certifications, stack upgrades, and pricing positioning.',
    benefits: [
      'Personalized quarterly upskilling roadmap',
      'Hourly rate benchmarking by specialization',
      'Identifies underserved high-budget niches',
    ],
    featuredOnHome: true,
    workspaceRoute: '/ai/career-coach',
    sampleInput: 'Current Stack: React, Tailwind, Node.js · Current Rate: $45/hr',
    sampleOutput: [
      'Top Rate Multiplier Skill: Next.js Server Actions + Spring Boot Microservices (+28% demand)',
      'Target Rate Band After Upskill: $65 – $85/hr',
      'Action Item: Publish 1 end-to-end case study featuring performance benchmarks.',
    ],
  },
  {
    slug: 'scam-detection',
    name: 'AI Scam & Fraud Detection',
    badge: 'Trust Shield',
    shortDesc: 'Detects off-platform payment evasion, phishing links, and anomalous job posts.',
    fullDesc:
      'Continuously scores job posts, chat messages, and profile changes for social engineering, free-work scams, or off-escrow solicitation risks.',
    benefits: [
      'Protects freelancers from unpaid off-platform work',
      'Flags suspicious recruiter patterns before escrow',
      'Feeds real-time anomaly alerts to Admin governance',
    ],
    featuredOnHome: true,
    workspaceRoute: '/ai/career-coach',
    sampleInput: 'Scan message: "Contact me on external app first and wire test fee..."',
    sampleOutput: [
      'Risk Score: 96 / 100 (HIGH RISK)',
      'Detected Pattern: Off-platform solicitation + advance-fee red flag',
      'Action: Blocked & escalated to Trust & Safety Governance queue',
    ],
  },
  {
    slug: 'portfolio-analyzer',
    name: 'AI Portfolio Analyzer',
    badge: 'Case Study Audit',
    shortDesc: 'Evaluates portfolio projects, GitHub links, and case study depth.',
    fullDesc:
      'Reviews project write-ups, technology coverage, and repository metadata to highlight technical depth and missing architecture storytelling.',
    benefits: [
      'Scores clarity of problem-solution storytelling',
      'Checks technology tag consistency',
      'Highlights missing live demo or architecture artifacts',
    ],
    featuredOnHome: false,
    workspaceRoute: '/ai/resume-analyzer',
    sampleInput: 'Portfolio Item: SkillBridge Realtime Workspace + Kanban System',
    sampleOutput: [
      'Portfolio Strength: 89 / 100',
      'Strength: Strong UI/UX + state machine engineering clarity',
      'Tip: Attach load-testing metrics and ERD preview screenshot.',
    ],
  },
  {
    slug: 'timeline-estimator',
    name: 'AI Timeline Estimator',
    badge: 'Schedule Planner',
    shortDesc: 'Breaks complex deliveries into realistic sprint dates and QA buffers.',
    fullDesc:
      'Predicts sprint cadence, QA/review turnaround buffers, and critical-path dependencies so clients and freelancers commit to achievable deadlines.',
    benefits: [
      'Sprint-by-sprint week allocation',
      'Built-in revision & integration buffers',
      'Reduces late-milestone friction',
    ],
    featuredOnHome: false,
    workspaceRoute: '/ai/budget-estimator',
    sampleInput: 'Full SaaS Web App + Design System + Admin Dashboard',
    sampleOutput: [
      'Projected Timeline: 6 Weeks (3 two-week sprints)',
      'Week 1-2: Design System & Auth · Week 3-4: Core Workflows · Week 5-6: Admin + E2E QA',
      'Buffer Allocation: 4 business days for client UAT',
    ],
  },
  {
    slug: 'meeting-summary',
    name: 'AI Meeting Summary & Action Items',
    badge: 'Meeting Copilot',
    shortDesc: 'Extracts decisions, blockers, owners, and due dates from project syncs.',
    fullDesc:
      'Turns client-freelancer video sync transcripts into structured minutes, assigned Kanban tasks, and confirmed milestone scope changes.',
    benefits: [
      'Automatic decision log after every video sync',
      'One-click action item extraction',
      'Shared clarity between Client and Freelancer',
    ],
    featuredOnHome: false,
    workspaceRoute: '/meetings',
    sampleInput: 'Sync Notes: Finalized PostgreSQL indexing & Milestone 2 QA checklist due Friday.',
    sampleOutput: [
      'Decision: Approved JWT token rotation schedule & dark-mode parity.',
      'Action Item [Freelancer]: Deploy staging build by Thursday 18:00 UTC.',
      'Action Item [Client]: Fund Milestone 3 escrow upon staging sign-off.',
    ],
  },
  {
    slug: 'progress-analysis',
    name: 'AI Workspace Progress Analysis',
    badge: 'Delivery Health',
    shortDesc: 'Monitors Kanban velocity, overdue tasks, and milestone completion risk.',
    fullDesc:
      'Analyzes active contract Kanban velocity, revision loops, and milestone target dates to surface early delivery risk alerts in the workspace.',
    benefits: [
      'Early bottleneck alerts before deadline slippage',
      'Tracks Kanban throughput vs planned burn',
      'Supports proactive scope adjustments',
    ],
    featuredOnHome: false,
    workspaceRoute: '/freelancer/dashboard',
    sampleInput: 'Contract #1: 9 tasks done, 2 in review, Milestone 2 due in 4 days',
    sampleOutput: [
      'Delivery Health: ON TRACK (91% velocity confidence)',
      'Completed Tasks: 9 / 12 total sprint items',
      'Suggestion: Prioritize security header verification ahead of Milestone 2 review.',
    ],
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  role: 'CLIENT' | 'FREELANCER';
  headline: string;
  companyOrTitle: string;
  rating: number;
  projectCategory: string;
  quote: string;
}

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'Marcus Vance',
    role: 'CLIENT',
    headline: 'VP Engineering, Apex Financial Labs',
    companyOrTitle: 'Enterprise FinTech Client',
    rating: 5.0,
    projectCategory: 'Web Development',
    quote:
      'SkillBridge AI Matching paired us with a vetted Spring Boot & React architect in under 4 hours. Milestone escrow gave our finance team complete audit confidence.',
  },
  {
    id: 'test-2',
    name: 'Swaraj Gondchawar',
    role: 'FREELANCER',
    headline: 'Principal Full Stack Architect',
    companyOrTitle: 'Top Rated Freelancer · $95/hr',
    rating: 4.98,
    projectCategory: 'Cloud Computing',
    quote:
      'Having proposals, Kanban task boards, files, and automated milestone escrow payouts inside one workspace doubled our shipping speed and eliminated invoice chasing.',
  },
  {
    id: 'test-3',
    name: 'Priya Nair',
    role: 'CLIENT',
    headline: 'Product Director, HealthPulse AI',
    companyOrTitle: 'Healthtech Startup Client',
    rating: 4.9,
    projectCategory: 'AI & Machine Learning',
    quote:
      'The AI Project Generator turned a rough two-paragraph idea into four crisp milestones with realistic budget bands before we even published the job.',
  },
  {
    id: 'test-4',
    name: 'Elena Rostova',
    role: 'FREELANCER',
    headline: 'Cloud & Cybersecurity Specialist',
    companyOrTitle: 'Verified Security Engineer · $110/hr',
    rating: 4.95,
    projectCategory: 'Cybersecurity',
    quote:
      'Built-in scam detection filters out off-platform time wasters automatically, so every client inquiry I receive is serious and escrow-backed.',
  },
  {
    id: 'test-5',
    name: 'David Chen',
    role: 'CLIENT',
    headline: 'Founder, CraftCommerce Studio',
    companyOrTitle: 'E-Commerce Client',
    rating: 4.9,
    projectCategory: 'UI/UX Design',
    quote:
      'Comparing shortlisted designers side by side alongside verified portfolio case studies helped us pick the exact visual direction in one afternoon.',
  },
  {
    id: 'test-6',
    name: 'Aarav Kulkarni',
    role: 'FREELANCER',
    headline: 'Mobile App Engineer (React Native)',
    companyOrTitle: 'Mobile Specialist · $75/hr',
    rating: 4.92,
    projectCategory: 'Mobile Development',
    quote:
      'The AI Resume Analyzer and Career Coach surfaced portfolio metrics clients actually care about—my proposal shortlist rate jumped noticeably.',
  },
];

export interface FaqEntry {
  id: string;
  category:
    | 'General Questions'
    | 'Client Questions'
    | 'Freelancer Questions'
    | 'Payments'
    | 'AI Features'
    | 'Account Security';
  question: string;
  answer: string;
}

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'faq-1',
    category: 'General Questions',
    question: 'What is SkillBridge and how does it differ from traditional job boards?',
    answer:
      'SkillBridge combines explainable AI compatibility matching, milestone-based escrow custody, real-time messaging, video meetings, and built-in Kanban project workspaces in one unified marketplace.',
  },
  {
    id: 'faq-2',
    category: 'General Questions',
    question: 'Can I register as an Administrator from the public Sign Up page?',
    answer:
      'No. Public registration strictly supports Freelancer and Client accounts. Administrator accounts are provisioned internally and sign in exclusively via the restricted Admin login console.',
  },
  {
    id: 'faq-3',
    category: 'Client Questions',
    question: 'How does SkillBridge help me scope a project and shortlist talent?',
    answer:
      'Our 7-step Post Project wizard includes the AI Project Description Generator and AI Budget Estimator, plus side-by-side freelancer comparisons ranked by skill match score.',
  },
  {
    id: 'faq-4',
    category: 'Client Questions',
    question: 'When do I approve work and release escrow funds?',
    answer:
      'You deposit funds for each milestone before work begins. Funds remain protected in escrow until the freelancer submits deliverables in the workspace and you click Approve & Release.',
  },
  {
    id: 'faq-5',
    category: 'Freelancer Questions',
    question: 'How can freelancers boost visibility and win more proposals?',
    answer:
      'Complete all onboarding profile sections, run the AI Resume Analyzer, attach case studies in your portfolio, and use the AI Proposal Assistant to structure clear milestone plans.',
  },
  {
    id: 'faq-6',
    category: 'Freelancer Questions',
    question: 'Can I edit or withdraw a proposal after submitting?',
    answer:
      'Yes, proposals in DRAFT or SUBMITTED state can be edited or withdrawn directly from My Proposals before a client initiates a formal contract.',
  },
  {
    id: 'faq-7',
    category: 'Payments',
    question: 'How are platform fees and milestone payouts calculated?',
    answer:
      'Platform service fees are transparently displayed before funding or submitting any bid on our Pricing page and inside your contract breakdown, with instant digital invoice generation.',
  },
  {
    id: 'faq-8',
    category: 'Payments',
    question: 'What happens if there is a disagreement on a milestone deliverable?',
    answer:
      'Clients can request structured revisions directly on the milestone card, or either party can open a formal Governance Dispute resolved by SkillBridge Administrators reviewing workspace evidence.',
  },
  {
    id: 'faq-9',
    category: 'AI Features',
    question: 'What AI capabilities are included on SkillBridge?',
    answer:
      'SkillBridge provides 11 AI engines: Resume Analyzer, Portfolio Analyzer, Smart Talent Matching, Project Generator, Proposal Assistant, Budget Estimator, Timeline Estimator, Scam Detection, Career Coach, Meeting Summary, and Workspace Progress Analysis.',
  },
  {
    id: 'faq-10',
    category: 'Account Security',
    question: 'How does SkillBridge protect user accounts and detect fraud?',
    answer:
      'Accounts use email OTP verification, role-based access enforcement, two-factor administrative sessions, audit logging, and real-time AI fraud screening for suspicious messages or listings.',
  },
];

export interface BlogArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedAt: string;
  author: string;
  summary: string;
  body: string[];
  tags: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'ai-milestone-scoping-guide',
    title: 'How AI-Assisted Scoping Cuts Freelance Delivery Disputes by Half',
    category: 'Client Playbook',
    readTime: '6 min read',
    publishedAt: 'Nov 2026',
    author: 'Swaraj Gondchawar',
    summary:
      'Why ambiguous briefs create scope creep—and how breaking work into funded verification milestones keeps both engineering teams and clients aligned.',
    body: [
      'Most software contracting friction begins before a single line of code is written: vague briefs, missing acceptance criteria, and unpriced edge cases.',
      'By generating explicit deliverables per milestone and locking escrow proportionally (such as 20% Architecture, 45% Core Build, 20% Integration, 15% QA & Launch), both sides share a crystal-clear definition of done.',
      'Inside SkillBridge, every milestone binds Kanban tasks, uploaded review files, and escrow release actions in one auditable timeline.',
    ],
    tags: ['Project Scoping', 'Milestone Escrow', 'AI Matching'],
  },
  {
    slug: 'winning-technical-proposals-checklist',
    title: 'The Technical Proposal Checklist That Doubles Client Shortlist Rates',
    category: 'Freelancer Growth',
    readTime: '5 min read',
    publishedAt: 'Nov 2026',
    author: 'Mayur Shinde',
    summary:
      'Move past generic cover letters by mapping proposed architecture steps, risk mitigations, and verifiable portfolio proof directly to client milestones.',
    body: [
      'Generic "I can build this fast" messages rarely pass initial screening. Hiring managers scan for concrete evidence that you read their technical constraints.',
      'Lead with a 3-sentence architectural diagnosis, propose concrete milestone checkpoints, and link one relevant case study with measurable outcomes.',
      'SkillBridge AI Proposal Assistant scores each draft for specificity before you click Submit.',
    ],
    tags: ['Proposals', 'Freelancer Tips', 'AI Career Center'],
  },
  {
    slug: 'zero-trust-freelance-escrow-security',
    title: 'Inside SkillBridge Trust Architecture: RBAC, Fraud Heuristics & Escrow Audits',
    category: 'Platform Security',
    readTime: '7 min read',
    publishedAt: 'Oct 2026',
    author: 'Swaraj Bidkar',
    summary:
      'How isolated Admin consoles, off-platform scam heuristics, and strict state machines protect marketplace liquidity.',
    body: [
      'Two-sided talent marketplaces face coordinated fraud attempts—from cloned portfolios to social engineering requests pushing payments off-platform.',
      'SkillBridge enforces server-style Role-Based Access Control across UI routes and actions, pairs milestone approvals with audit trails, and runs real-time scam risk scoring across briefs and messages.',
    ],
    tags: ['Security', 'RBAC', 'Fraud Guard'],
  },
];

export const ENGINEERING_TEAM = [
  {
    name: 'Swaraj Gondchawar',
    role: 'Lead Full Stack Engineer & Architecture',
    bio: 'Designed SkillBridge monorepo architecture, Spring Boot API layer, and AI integration engines.',
  },
  {
    name: 'Mayur Shinde',
    role: 'Frontend Engineer & UI/UX Systems',
    bio: 'Crafted the dark/light theme engine, design tokens, responsive navigation, and Kanban workspaces.',
  },
  {
    name: 'Swaraj Bidkar',
    role: 'Authentication, Security & State Management',
    bio: 'Engineered stateless JWT role-based authentication, Zod validation contracts, and session routing.',
  },
  {
    name: 'Parth Waghire',
    role: 'Backend, Database & QA Engineering',
    bio: 'Structured relational MySQL/Flyway schemas, milestone escrow ledgers, and admin governance workflows.',
  },
];
