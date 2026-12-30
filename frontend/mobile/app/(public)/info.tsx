import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

type PublicTab =
  | 'how'
  | 'about'
  | 'categories'
  | 'features'
  | 'pricing'
  | 'testimonials'
  | 'blog'
  | 'contact'
  | 'faq'
  | 'legal';

const TAB_LIST: Array<{ key: PublicTab; label: string }> = [
  { key: 'how', label: 'How It Works' },
  { key: 'categories', label: 'Categories' },
  { key: 'features', label: 'Features & AI' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'about', label: 'About Us' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'blog', label: 'Blog & Guides' },
  { key: 'contact', label: 'Contact Us' },
  { key: 'faq', label: 'FAQ' },
  { key: 'legal', label: 'Policies' },
];

const CATEGORIES = [
  { name: 'Full-Stack Web', skills: 'React, Next.js, Spring Boot, Node.js' },
  { name: 'Mobile Engineering', skills: 'React Native, Expo, Kotlin, Swift' },
  { name: 'AI & Machine Learning', skills: 'Spring AI, LLMs, Python, RAG' },
  { name: 'Cloud & DevOps', skills: 'Docker, Kubernetes, AWS, CI/CD' },
  { name: 'UI/UX Product Design', skills: 'Figma, Design Systems, Prototyping' },
  { name: 'Cybersecurity & QA', skills: 'OWASP, Automation, Load Testing' },
];

const AI_FEATURES = [
  { title: 'AI Resume Analyzer', desc: 'Scores CV market readiness (0-100) and extracts skill graphs.' },
  { title: 'Smart Talent Matching', desc: 'Explainable compatibility across stack, availability & budget.' },
  { title: 'AI Proposal Coach', desc: 'Tailors bids to milestone requirements with quality scores.' },
  { title: 'AI Project Monitoring', desc: 'Live EVM (`SPI`/`CPI`), delay forecasts & risk alerts.' },
  { title: 'AI Scam Shield', desc: 'Screens messages & briefs for off-platform fraud signals.' },
];

const TESTIMONIALS = [
  { quote: 'Explainable AI matching and milestone escrow eliminated hiring guesswork completely.', author: 'Marcus Vance', role: 'VP Engineering, Apex Financial Labs' },
  { quote: 'I track every feature, bug, and rupee inside one mobile dashboard.', author: 'Priya Deshmukh', role: 'Product Lead, NovaHealth' },
  { quote: 'Change requests and versioned deliverables protect freelancers against scope creep.', author: 'Swaraj Gondchawar', role: 'Lead Full-Stack Architect' },
];

const BLOG_GUIDES = [
  { title: 'Designing Immutable Project Baselines', tag: 'Governance', read: '5 min read' },
  { title: 'Earned Value Management (SPI & CPI) Explained', tag: 'Monitoring', read: '6 min read' },
  { title: 'Escrow Security & Scam Prevention Patterns', tag: 'Trust & Safety', read: '4 min read' },
];

const FAQ_LIST = [
  {
    q: 'How does SkillBridge protect project payments?',
    a: 'Every milestone follows strict escrow locking before work starts and instant release upon client approval.',
  },
  {
    q: 'Can Admin accounts be created from public registration?',
    a: 'No. Public registration strictly supports Freelancer and Client accounts. Admins authenticate through the isolated Governance login.',
  },
  {
    q: 'What AI tools are included on Web & Mobile?',
    a: 'Resume Analyzer, Proposal Coach, Project Scope Generator, Budget & Timeline Forecaster, Talent Matching, and AI Project Monitoring.',
  },
  {
    q: 'How do scope changes work after contract signing?',
    a: 'Either party submits a formal Change Request with cost and timeline impact. Both parties must approve before revising the project baseline.',
  },
];

export default function PublicInfoScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { palette } = useMobileApp();
  const validTabs: PublicTab[] = TAB_LIST.map((t) => t.key);
  const initialTab: PublicTab = validTabs.includes(tab as PublicTab) ? (tab as PublicTab) : 'how';

  const [activeTab, setActiveTab] = useState<PublicTab>(initialTab);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [calcBudget, setCalcBudget] = useState('50000');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const numericBudget = Math.max(0, Number(calcBudget.replace(/[^0-9.]/g, '')) || 0);
  const clientFee = Math.round(numericBudget * 0.03);
  const freelancerFee = Math.round(numericBudget * 0.05);
  const freelancerNet = Math.max(0, numericBudget - freelancerFee);

  const handleContactSubmit = () => {
    if (!contactName.trim() || !contactEmail.includes('@') || contactMsg.trim().length < 8) {
      Alert.alert('Check Form', 'Enter your name, valid email, and a short message (8+ chars).');
      return;
    }
    Alert.alert('Message Sent', 'SkillBridge Support received your inquiry and will reply within 24 hours.');
    setContactName('');
    setContactEmail('');
    setContactMsg('');
  };

  return (
    <ScreenContainer>
      <AppHeader title="SkillBridge Guide" subtitle="Platform, AI Suite, Pricing & Policies" />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TAB_LIST.map((item) => (
            <FilterChip
              key={item.key}
              label={item.label}
              active={activeTab === item.key}
              onPress={() => setActiveTab(item.key)}
            />
          ))}
        </ScrollView>

        {activeTab === 'how' && (
          <Card>
            <Badge label="Milestone Escrow Workflow" tone="primary" />
            <Text style={[styles.heading, { color: palette.text }]}>End-to-End Execution Pipeline</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              1. Client posts project or uses AI Project Scope Generator.{'\n'}
              2. Verified freelancers submit milestone-backed proposals.{'\n'}
              3. Contract acceptance locks an immutable Project Baseline.{'\n'}
              4. Client funds escrow milestones (`PENDING → FUNDED`).{'\n'}
              5. Specialist executes Kanban tasks, logs time, and submits versioned deliverables.{'\n'}
              6. Client reviews QA/monitoring telemetry and approves payment release.
            </Text>
          </Card>
        )}

        {activeTab === 'categories' && (
          <>
            {CATEGORIES.map((cat) => (
              <Card key={cat.name}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.heading, { color: palette.text }]}>{cat.name}</Text>
                  <TouchableOpacity onPress={() => router.push('/(public)/projects')}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>Explore →</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.body, { color: palette.textMuted }]}>{cat.skills}</Text>
              </Card>
            ))}
          </>
        )}

        {activeTab === 'features' && (
          <>
            {AI_FEATURES.map((feat) => (
              <Card key={feat.title}>
                <Badge label="AI Capability" tone="secondary" />
                <Text style={[styles.heading, { color: palette.text }]}>{feat.title}</Text>
                <Text style={[styles.body, { color: palette.textMuted }]}>{feat.desc}</Text>
              </Card>
            ))}
          </>
        )}

        {activeTab === 'pricing' && (
          <Card>
            <Badge label="Transparent Escrow Pricing" tone="success" />
            <Text style={[styles.heading, { color: palette.text }]}>Fee Calculator</Text>
            <FieldInput
              label="Contract Value (INR ₹)"
              value={calcBudget}
              onChangeText={setCalcBudget}
              keyboardType="numeric"
              placeholder="50000"
            />
            <View style={{ gap: 6, marginTop: 4 }}>
              <Text style={[styles.body, { color: palette.text }]}>
                Client Escrow Fee (3%): ₹{clientFee.toLocaleString()}
              </Text>
              <Text style={[styles.body, { color: palette.text }]}>
                Freelancer Service Fee (5%): ₹{freelancerFee.toLocaleString()}
              </Text>
              <Text style={[styles.heading, { color: palette.primary }]}>
                Net Freelancer Payout: ₹{freelancerNet.toLocaleString()}
              </Text>
            </View>
          </Card>
        )}

        {activeTab === 'about' && (
          <Card>
            <Badge label="Project Engineering Team" tone="secondary" />
            <Text style={[styles.heading, { color: palette.text }]}>Built by SkillBridge Team</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              Core Team Members:{'\n'}
              • Swaraj Gondchawar{'\n'}
              • Mayur Shinde{'\n'}
              • Swaraj Bidkar{'\n'}
              • Parth Waghire{'\n\n'}
              Stack: Spring Boot + Spring AI (Planned Backend), React 18 Web Workspace, and Expo React Native Mobile App sharing `@skillbridge/shared`.
            </Text>
          </Card>
        )}

        {activeTab === 'testimonials' &&
          TESTIMONIALS.map((item) => (
            <Card key={item.author}>
              <Text style={[styles.body, { color: palette.text, fontStyle: 'italic' }]}>
                &ldquo;{item.quote}&rdquo;
              </Text>
              <Text style={[styles.heading, { color: palette.primary, fontSize: 14 }]}>
                {item.author}
              </Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{item.role}</Text>
            </Card>
          ))}

        {activeTab === 'blog' &&
          BLOG_GUIDES.map((post) => (
            <Card key={post.title}>
              <Badge label={`${post.tag} · ${post.read}`} tone="primary" />
              <Text style={[styles.heading, { color: palette.text }]}>{post.title}</Text>
              <Text style={[styles.body, { color: palette.textMuted }]}>
                Full engineering walkthrough available inside the SkillBridge Web Resource Hub.
              </Text>
            </Card>
          ))}

        {activeTab === 'contact' && (
          <Card>
            <Badge label="24h Support SLA" tone="primary" />
            <Text style={[styles.heading, { color: palette.text }]}>Contact SkillBridge</Text>
            <FieldInput label="Full Name" value={contactName} onChangeText={setContactName} placeholder="Your name" />
            <FieldInput
              label="Work Email"
              value={contactEmail}
              onChangeText={setContactEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <FieldInput
              label="Message"
              value={contactMsg}
              onChangeText={setContactMsg}
              placeholder="How can our team help?"
              multiline
            />
            <PrimaryButton label="Send Message" onPress={handleContactSubmit} />
          </Card>
        )}

        {activeTab === 'faq' &&
          FAQ_LIST.map((item, idx) => (
            <Card key={item.q}>
              <TouchableOpacity onPress={() => setOpenFaq(openFaq === idx ? null : idx)}>
                <Text style={[styles.faqQ, { color: palette.text }]}>
                  {openFaq === idx ? '▾ ' : '▸ '}
                  {item.q}
                </Text>
              </TouchableOpacity>
              {openFaq === idx && <Text style={[styles.body, { color: palette.textMuted }]}>{item.a}</Text>}
            </Card>
          ))}

        {activeTab === 'legal' && (
          <Card>
            <Badge label="Terms, Privacy & Policies" tone="success" />
            <Text style={[styles.heading, { color: palette.text }]}>Platform Governance Policies</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              • Terms of Service: Bilateral milestone agreements bind deliverables and payout schedules.{'\n'}
              • Privacy Policy: Personal data is protected behind RBAC and never sold to third parties.{'\n'}
              • Cookie Policy: Minimal local/session storage for authentication, theme, and language preference.{'\n'}
              • Refund &amp; Dispute Policy: Unfunded or disputed escrow balances are mediated by Admin Governance using logged evidence.{'\n'}
              • Community Guidelines: Zero tolerance for off-platform solicitation, fraud, or unconsented redistribution.
            </Text>
          </Card>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  body: { fontSize: 13, lineHeight: 21 },
  faqQ: { fontSize: 14, fontWeight: '800' },
});
