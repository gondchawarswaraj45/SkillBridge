import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

const FAQ_LIST = [
  {
    q: 'How does SkillBridge protect project payments?',
    a: 'Every milestone follows strict escrow locking before work starts and instant release upon client approval.',
  },
  {
    q: 'Can Admin accounts be created from public registration?',
    a: 'No. Public registration strictly supports Freelancer and Client accounts.',
  },
  {
    q: 'What AI tools are included on Web & Mobile?',
    a: 'Resume Analyzer, Proposal Coach, Project Scope Generator, Budget & Timeline Forecaster, and Talent Matching.',
  },
];

export default function PublicInfoScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { palette } = useMobileApp();
  const [activeTab, setActiveTab] = useState<'how' | 'about' | 'faq' | 'legal'>(
    tab === 'faq' || tab === 'about' || tab === 'legal' ? tab : 'how'
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <ScreenContainer>
      <AppHeader title="SkillBridge Guide" subtitle="Platform, Workflow & Team" />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          <FilterChip label="How It Works" active={activeTab === 'how'} onPress={() => setActiveTab('how')} />
          <FilterChip label="About Us" active={activeTab === 'about'} onPress={() => setActiveTab('about')} />
          <FilterChip label="FAQ" active={activeTab === 'faq'} onPress={() => setActiveTab('faq')} />
          <FilterChip label="Terms & Privacy" active={activeTab === 'legal'} onPress={() => setActiveTab('legal')} />
        </ScrollView>

        {activeTab === 'how' && (
          <Card>
            <Badge label="Milestone Escrow Workflow" tone="primary" />
            <Text style={[styles.heading, { color: palette.text }]}>End-to-End Execution Pipeline</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              1. Client posts project or uses AI Project Scope Generator.{'\n'}
              2. Verified freelancers submit milestone-backed proposals.{'\n'}
              3. Client hires and locks escrow funds per milestone (`PENDING → FUNDED`).{'\n'}
              4. Specialist executes Kanban tasks and submits deliverables (`IN_PROGRESS → UNDER_REVIEW`).{'\n'}
              5. Client approves deliverables or requests revisions until final completion.
            </Text>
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
              Architecture: Spring Boot 3 REST API, React 18 Web Workspace, and Expo SDK 52 Mobile App sharing TypeScript domain contracts.
            </Text>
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
            <Badge label="Escrow & Privacy Charter" tone="success" />
            <Text style={[styles.heading, { color: palette.text }]}>Escrow &amp; Data Protection</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              Milestone funds remain custodied strictly inside SkillBridge Escrow until explicit client approval or dispute governance resolution. Passwords, PII, and payment details are validated locally and protected behind RBAC guards.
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
  heading: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  body: { fontSize: 13, lineHeight: 21 },
  faqQ: { fontSize: 14, fontWeight: '800' },
});
