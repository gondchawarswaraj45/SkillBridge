import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { MobileProposal, useMobileApp } from '../../context/MobileAppContext';

const TABS: ('ALL' | MobileProposal['status'])[] = [
  'ALL',
  'SUBMITTED',
  'SHORTLISTED',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
];

export default function FreelancerProposalsScreen() {
  const router = useRouter();
  const { palette, proposals, withdrawProposal } = useMobileApp();
  const [tab, setTab] = useState<'ALL' | MobileProposal['status']>('ALL');

  const list = proposals.filter((p) => tab === 'ALL' || p.status === tab);

  const tone = (status: MobileProposal['status']) => {
    if (status === 'ACCEPTED') return 'success';
    if (status === 'SHORTLISTED') return 'secondary';
    if (status === 'REJECTED' || status === 'WITHDRAWN') return 'danger';
    return 'primary';
  };

  return (
    <ScreenContainer>
      <AppHeader title="My Proposals" subtitle={`${proposals.length} total bids`} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map((t) => (
            <FilterChip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {list.map((p) => (
          <Card key={p.id}>
            <View style={styles.rowBetween}>
              <Badge label={p.status} tone={tone(p.status)} />
              <Text style={{ fontWeight: '800', color: palette.primary }}>
                ${p.proposedBudget.toLocaleString()}
              </Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{p.jobTitle}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              {p.clientName} · {p.duration} · Submitted {p.submittedAt}
            </Text>
            <Text numberOfLines={2} style={{ fontSize: 12, color: palette.textMuted }}>
              {p.coverLetter}
            </Text>
            {p.clientViewed && <Badge label="Client Viewed ✓" tone="neutral" />}

            <View style={styles.actionRow}>
              {p.status === 'SUBMITTED' && (
                <PrimaryButton
                  label="Withdraw"
                  variant="outline"
                  onPress={() => {
                    withdrawProposal(p.id);
                    Alert.alert('Proposal Withdrawn', `Bid ${p.id} withdrawn.`);
                  }}
                  style={{ flex: 1 }}
                />
              )}
              {p.status === 'ACCEPTED' && (
                <PrimaryButton
                  label="Open Workspace →"
                  onPress={() => router.push('/(freelancer)/projects')}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
});
